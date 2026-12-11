import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    cvUrl: { type: String, required: [true, 'File CV là bắt buộc'] },
    coverLetter: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'interview', 'accepted', 'rejected'],
      default: 'pending',
    },
    score: { type: Number, min: 0, max: 100, default: null },
    feedback: { type: String, default: '' },
  },
  { timestamps: true }
);

// Chặn một ứng viên nộp trùng nhiều lần vào cùng 1 tin tuyển dụng
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
