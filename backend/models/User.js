import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Họ tên là bắt buộc'], trim: true },
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Mật khẩu là bắt buộc'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
    },
    role: {
      type: String,
      enum: ['admin', 'recruiter', 'candidate'],
      default: 'candidate',
    },
    isActive: { type: Boolean, default: true },
    companyName: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
