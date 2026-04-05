require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  console.log('Cleared users');

  // Create HOD
  await User.create({
    name: 'Dr. Rajesh Kumar',
    email: 'hod@college.edu',
    password: 'hod123',
    role: 'hod',
    department: 'Computer Science',
    employeeId: 'HOD001',
    phone: '9876543210'
  });

  // Create Faculty members
  await User.create([
    {
      name: 'Prof. Anita Sharma',
      email: 'faculty@college.edu',
      password: 'faculty123',
      role: 'faculty',
      department: 'Computer Science',
      employeeId: 'FAC001',
      phone: '9876543211'
    },
    {
      name: 'Prof. Suresh Reddy',
      email: 'suresh@college.edu',
      password: 'faculty123',
      role: 'faculty',
      department: 'Computer Science',
      employeeId: 'FAC002',
      phone: '9876543212'
    }
  ]);

  console.log('✅ Demo users created:');
  console.log('   HOD:     hod@college.edu     / hod123');
  console.log('   Faculty: faculty@college.edu / faculty123');
  console.log('   Faculty: suresh@college.edu  / faculty123');
  await mongoose.disconnect();
};

seed().catch(console.error);
