import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  submissionUrl: {
    type: String,
    required: [true, 'Đường dẫn bài nộp là bắt buộc'],
    trim: true,
  },
  note: { type: String, default: '' },
  grade: { type: Number, min: 0, max: 100, default: null },
  submittedAt: { type: Date, default: Date.now },
});

const interviewTaskSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    title: { type: String, required: [true, 'Tiêu đề bài test là bắt buộc'], trim: true },
    instructions: { type: String, required: [true, 'Đề bài hướng dẫn là bắt buộc'] },
    dueDate: { type: Date, default: null },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

export default mongoose.model('InterviewTask', interviewTaskSchema);
