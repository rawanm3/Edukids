const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  // الباسورد مش required لو المستخدم مسجل بجوجل
  password: { type: String, required: false }, 
  googleId: { type: String }, // عشان نخزن الـ ID بتاع جوجل
  role: { 
    type: String, 
    enum: ['user', 'admin'], 
    default: 'user' 
  },
  enrolledCourses: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Course' 
  }] 
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);