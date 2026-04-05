const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"Faculty Leave System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error('❌ Email error:', err.message);
  }
};

const leaveAppliedEmail = (facultyName, leaveType, startDate, endDate, hodEmail) => {
  return sendEmail({
    to: hodEmail,
    subject: `New Leave Request from ${facultyName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden">
        <div style="background:#1e3a5f;padding:20px;color:white">
          <h2 style="margin:0">📋 New Leave Request</h2>
        </div>
        <div style="padding:24px">
          <p>A new leave request has been submitted and requires your approval.</p>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px;background:#f5f5f5;font-weight:bold">Faculty</td><td style="padding:8px">${facultyName}</td></tr>
            <tr><td style="padding:8px;background:#f5f5f5;font-weight:bold">Leave Type</td><td style="padding:8px;text-transform:capitalize">${leaveType}</td></tr>
            <tr><td style="padding:8px;background:#f5f5f5;font-weight:bold">From</td><td style="padding:8px">${new Date(startDate).toDateString()}</td></tr>
            <tr><td style="padding:8px;background:#f5f5f5;font-weight:bold">To</td><td style="padding:8px">${new Date(endDate).toDateString()}</td></tr>
          </table>
          <p style="margin-top:20px">Please login to the portal to approve or reject this request.</p>
        </div>
      </div>`
  });
};

const leaveStatusEmail = (facultyEmail, facultyName, status, leaveType, hodComment) => {
  const color = status === 'approved' ? '#22c55e' : '#ef4444';
  return sendEmail({
    to: facultyEmail,
    subject: `Leave Request ${status.toUpperCase()}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden">
        <div style="background:${color};padding:20px;color:white">
          <h2 style="margin:0">Leave Request ${status.charAt(0).toUpperCase() + status.slice(1)}</h2>
        </div>
        <div style="padding:24px">
          <p>Dear ${facultyName},</p>
          <p>Your <strong>${leaveType}</strong> leave request has been <strong style="color:${color}">${status}</strong>.</p>
          ${hodComment ? `<p><strong>HOD Comment:</strong> ${hodComment}</p>` : ''}
          <p>Login to the portal to view details.</p>
        </div>
      </div>`
  });
};

module.exports = { sendEmail, leaveAppliedEmail, leaveStatusEmail };
