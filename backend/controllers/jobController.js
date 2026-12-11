import Job from '../models/Job.js';
import Application from '../models/Application.js';
import InterviewTask from '../models/InterviewTask.js';
import User from '../models/User.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const attachApplicationCounts = async (jobs) => {
  if (!jobs.length) return [];
  const jobIds = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: '$jobId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return jobs.map((j) => {
    const obj = j.toObject ? j.toObject() : j;
    return {
      ...obj,
      applicationCount: countMap.get(obj._id.toString()) || 0,
    };
  });
};

export const getJobs = async (req, res, next) => {
  try {
    const { keyword, location, category, jobType, status } = req.query;
    const filter = {};

    if (location?.trim()) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }
    if (category?.trim()) {
      filter.category = category.trim();
    }
    if (jobType?.trim()) {
      filter.jobType = jobType.trim();
    }
    if (status?.trim()) {
      filter.status = status.trim();
    }

    if (keyword?.trim()) {
      const regex = new RegExp(escapeRegex(keyword.trim()), 'i');
      const matchingRecruiters = await User.find({
        role: 'recruiter',
        companyName: regex,
      }).select('_id');

      filter.$or = [
        { title: regex },
        { description: regex },
        { requirements: regex },
        { recruiterId: { $in: matchingRecruiters.map((u) => u._id) } },
      ];
    }

    const jobs = await Job.find(filter)
      .populate('recruiterId', 'fullName email companyName phone')
      .sort({ createdAt: -1 });

    const enriched = await attachApplicationCounts(jobs);
    return res.json({ jobs: enriched });
  } catch (error) {
    return next(error);
  }
};

export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id })
      .populate('recruiterId', 'fullName email companyName phone')
      .sort({ createdAt: -1 });

    const enriched = await attachApplicationCounts(jobs);
    return res.json({ jobs: enriched });
  } catch (error) {
    return next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiterId',
      'fullName email companyName phone'
    );
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng!' });
    }
    const [enriched] = await attachApplicationCounts([job]);
    return res.json({ job: enriched });
  } catch (error) {
    return next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      requirements,
      category,
      location,
      salaryRange,
      jobType,
      deadline,
      status,
    } = req.body;

    const job = await Job.create({
      title,
      description,
      requirements,
      category,
      location,
      salaryRange,
      jobType: jobType || 'Full-time',
      deadline,
      status: status || 'open',
      recruiterId: req.user._id,
    });

    const populated = await Job.findById(job._id).populate(
      'recruiterId',
      'fullName email companyName phone'
    );
    return res.status(201).json({
      job: { ...populated.toObject(), applicationCount: 0 },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng!' });
    }

    const isOwner = job.recruiterId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền chỉnh sửa tin này!' });
    }

    const allowedFields = [
      'title',
      'description',
      'requirements',
      'category',
      'location',
      'salaryRange',
      'jobType',
      'deadline',
      'status',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();
    const populated = await Job.findById(job._id).populate(
      'recruiterId',
      'fullName email companyName phone'
    );
    const [enriched] = await attachApplicationCounts([populated]);
    return res.json({ job: enriched });
  } catch (error) {
    return next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng!' });
    }

    const isOwner = job.recruiterId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa tin tuyển dụng này!' });
    }

    await Promise.all([
      Job.findByIdAndDelete(job._id),
      Application.deleteMany({ jobId: job._id }),
      InterviewTask.deleteMany({ jobId: job._id }),
    ]);

    return res.json({ message: 'Đã xóa tin tuyển dụng thành công!' });
  } catch (error) {
    return next(error);
  }
};
