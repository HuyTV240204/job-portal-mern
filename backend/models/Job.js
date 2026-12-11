import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Tiêu đề công việc là bắt buộc'], trim: true },
    description: { type: String, required: [true, 'Mô tả công việc là bắt buộc'] },
    requirements: { type: String, required: [true, 'Yêu cầu ứng viên là bắt buộc'] },
    category: { type: String, required: [true, 'Ngành nghề là bắt buộc'], trim: true },
    location: { type: String, required: [true, 'Địa điểm là bắt buộc'], trim: true },
    salaryRange: { type: String, required: [true, 'Mức lương là bắt buộc'], trim: true },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Remote'],
      default: 'Full-time',
    },
    deadline: { type: Date, required: [true, 'Hạn nộp hồ sơ là bắt buộc'] },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
