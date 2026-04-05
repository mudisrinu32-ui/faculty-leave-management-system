const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['faculty', 'hod'], default: 'faculty' },
  department: { type: String, required: true },
  employeeId: { type: String, required: true, unique: true },
  phone: { type: String },
  leaveBalance: {
    casual: { type: Number, default: 12 },
    medical: { type: Number, default: 10 },
    earned: { type: Number, default: 15 },
    special: { type: Number, default: 5 }
  }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
