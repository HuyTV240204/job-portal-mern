import Application from '../models/Application.js';
import Job from '../models/Job.js';

const populateApplicationQuery = (query) =>
  query
    .populate({
      path: 'jobId',
      populate: { path: 'recruiterId', select: 'fullName email companyName phone' },
    })
    .populate('candidateId', 'fullName email phone role isActive');

export const applyJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Tin tuyển dụng không tồn tại!' });
    }
    if (job.status !== 'open') {
      return res.status(400).json({ message: 'Tin tuyển dụng này đã đóng, không nhận thêm hồ sơ.' });
    }

    const existing = await Application.findOne({
      jobId,
      candidateId: req.user._id,
    });
    if (existing) {
      return res.status(409).json({ message: 'Bạn đã ứng tuyển vào vị trí này trước đó!' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng tải lên file CV định dạng PDF!' });
    }

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      cvUrl: `/uploads/${req.file.filename}`,
      coverLetter: (coverLetter || '').trim(),
    });

    const populated = await populateApplicationQuery(Application.findById(application._id));
    return res.status(201).json({ application: populated });
  } catch (error) {
    return next(error);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await populateApplicationQuery(
      Application.find({ candidateId: req.user._id }).sort({ createdAt: -1 })
    );
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
};

export const getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng!' });
    }

    const isOwner = job.recruiterId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xem ứng viên của tin này!' });
    }

    const applications = await populateApplicationQuery(
      Application.find({ jobId }).sort({ createdAt: -1 })
    );
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
};

export const evaluateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, score, feedback } = req.body;

    const application = await Application.findById(id).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ ứng tuyển!' });
    }

    const isOwner =
      application.jobId?.recruiterId?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền đánh giá hồ sơ này!' });
    }

    if (status) {
      const validStatuses = ['pending', 'interview', 'accepted', 'rejected'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Trạng thái hồ sơ không hợp lệ!' });
      }
      application.status = status;
    }

    if (score === '' || score === null) {
      application.score = null;
    } else if (score !== undefined) {
      const numScore = Number(score);
      if (Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
        return res.status(400).json({ message: 'Điểm đánh giá phải nằm trong khoảng 0 đến 100!' });
      }
      application.score = numScore;
    }

    if (feedback !== undefined) {
      application.feedback = feedback;
    }

    await application.save();
    const populated = await populateApplicationQuery(Application.findById(application._id));
    return res.json({ application: populated });
  } catch (error) {
    return next(error);
  }
};
