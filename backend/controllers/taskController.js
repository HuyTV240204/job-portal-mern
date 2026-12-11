import InterviewTask from '../models/InterviewTask.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

const populateTaskQuery = (query) =>
  query
    .populate({
      path: 'jobId',
      populate: { path: 'recruiterId', select: 'fullName email companyName' },
    })
    .populate('submissions.candidateId', 'fullName email phone');

export const getTasksByJob = async (req, res, next) => {
  try {
    const tasks = await populateTaskQuery(
      InterviewTask.find({ jobId: req.params.jobId }).sort({ createdAt: -1 })
    );
    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

export const getMyCandidateTasks = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id }).select('jobId');
    const appliedJobIds = applications.map((a) => a.jobId);

    const tasks = await populateTaskQuery(
      InterviewTask.find({ jobId: { $in: appliedJobIds } }).sort({ createdAt: -1 })
    );
    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

export const getRecruiterTasks = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id }).select('_id');
    const jobIds = jobs.map((j) => j._id);

    const tasks = await populateTaskQuery(
      InterviewTask.find({ jobId: { $in: jobIds } }).sort({ createdAt: -1 })
    );
    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { title, instructions, dueDate } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng!' });
    }
    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền tạo bài test cho tin này!' });
    }

    const task = await InterviewTask.create({
      jobId,
      title,
      instructions,
      dueDate: dueDate || null,
    });

    const populated = await populateTaskQuery(InterviewTask.findById(task._id));
    return res.status(201).json({ task: populated });
  } catch (error) {
    return next(error);
  }
};

export const submitTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { submissionUrl, note } = req.body;

    if (!submissionUrl?.trim()) {
      return res.status(400).json({ message: 'Vui lòng nhập đường dẫn bài làm!' });
    }

    const task = await InterviewTask.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy bài test!' });
    }

    const hasApplied = await Application.exists({
      jobId: task.jobId,
      candidateId: req.user._id,
    });
    if (!hasApplied) {
      return res.status(403).json({
        message: 'Bạn cần ứng tuyển vào công việc này trước khi nộp bài test!',
      });
    }

    const existingSub = task.submissions.find(
      (s) => s.candidateId.toString() === req.user._id.toString()
    );

    if (existingSub) {
      existingSub.submissionUrl = submissionUrl.trim();
      existingSub.note = (note || '').trim();
      existingSub.submittedAt = new Date();
    } else {
      task.submissions.push({
        candidateId: req.user._id,
        submissionUrl: submissionUrl.trim(),
        note: (note || '').trim(),
      });
    }

    await task.save();
    const populated = await populateTaskQuery(InterviewTask.findById(task._id));
    return res.json({ task: populated });
  } catch (error) {
    return next(error);
  }
};

export const gradeSubmission = async (req, res, next) => {
  try {
    const { taskId, submissionId } = req.params;
    const { grade } = req.body;

    const numGrade = Number(grade);
    if (grade === undefined || Number.isNaN(numGrade) || numGrade < 0 || numGrade > 100) {
      return res.status(400).json({ message: 'Điểm số phải từ 0 đến 100!' });
    }

    const task = await InterviewTask.findById(taskId).populate('jobId');
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy bài test!' });
    }

    const isOwner = task.jobId?.recruiterId?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền chấm điểm bài test này!' });
    }

    const submission = task.submissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Không tìm thấy bài nộp của ứng viên!' });
    }

    submission.grade = numGrade;
    await task.save();

    const populated = await populateTaskQuery(InterviewTask.findById(task._id));
    return res.json({ task: populated });
  } catch (error) {
    return next(error);
  }
};
