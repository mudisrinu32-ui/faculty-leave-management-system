const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const User = require('../models/User');
const { protect, hodOnly } = require('../middleware/auth');
const { leaveAppliedEmail, leaveStatusEmail } = require('../config/email');

// Calculate working days
const calcDays = (start, end) => {
  let count = 0;
  const cur = new Date(start);
  while (cur <= new Date(end)) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

// Apply for leave (faculty)
router.post('/apply', protect, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const totalDays = calcDays(startDate, endDate);
    if (totalDays <= 0) return res.status(400).json({ message: 'Invalid date range' });

    const user = await User.findById(req.user._id);
    if (user.leaveBalance[leaveType] < totalDays)
      return res.status(400).json({ message: `Insufficient ${leaveType} leave balance` });

    const leave = await Leave.create({
      faculty: req.user._id, leaveType, startDate, endDate, totalDays, reason
    });

    // Notify HOD
    const hod = await User.findOne({ role: 'hod', department: user.department });
    if (hod) await leaveAppliedEmail(user.name, leaveType, startDate, endDate, hod.email);

    const populated = await Leave.findById(leave._id).populate('faculty', 'name email department employeeId');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my leaves (faculty)
router.get('/my', protect, async (req, res) => {
  try {
    const leaves = await Leave.find({ faculty: req.user._id })
      .populate('faculty', 'name email department employeeId')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all leaves (HOD)
router.get('/all', protect, hodOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;

    const hod = await User.findById(req.user._id);
    const deptFaculty = await User.find({ department: hod.department, role: 'faculty' });
    const facultyIds = deptFaculty.map(f => f._id);
    filter.faculty = { $in: facultyIds };

    const leaves = await Leave.find(filter)
      .populate('faculty', 'name email department employeeId')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve / Reject leave (HOD)
router.put('/:id/action', protect, hodOnly, async (req, res) => {
  try {
    const { status, hodComment } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const leave = await Leave.findById(req.params.id).populate('faculty');
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'pending')
      return res.status(400).json({ message: 'Leave already processed' });

    leave.status = status;
    leave.hodComment = hodComment || '';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    await leave.save();

    // Deduct balance if approved
    if (status === 'approved') {
      await User.findByIdAndUpdate(leave.faculty._id, {
        $inc: { [`leaveBalance.${leave.leaveType}`]: -leave.totalDays }
      });
    }

    // Notify faculty
    await leaveStatusEmail(
      leave.faculty.email, leave.faculty.name,
      status, leave.leaveType, hodComment
    );

    const updated = await Leave.findById(leave._id)
      .populate('faculty', 'name email department employeeId')
      .populate('approvedBy', 'name');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel leave (faculty)
router.delete('/:id', protect, async (req, res) => {
  try {
    const leave = await Leave.findOne({ _id: req.params.id, faculty: req.user._id });
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'pending')
      return res.status(400).json({ message: 'Only pending leaves can be cancelled' });
    await leave.deleteOne();
    res.json({ message: 'Leave cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stats
router.get('/stats', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'faculty') {
      filter.faculty = req.user._id;
    } else {
      const hod = await User.findById(req.user._id);
      const faculty = await User.find({ department: hod.department, role: 'faculty' });
      filter.faculty = { $in: faculty.map(f => f._id) };
    }
    const [total, pending, approved, rejected] = await Promise.all([
      Leave.countDocuments(filter),
      Leave.countDocuments({ ...filter, status: 'pending' }),
      Leave.countDocuments({ ...filter, status: 'approved' }),
      Leave.countDocuments({ ...filter, status: 'rejected' }),
    ]);
    res.json({ total, pending, approved, rejected });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
