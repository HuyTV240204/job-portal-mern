import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import InterviewTask from '../models/InterviewTask.js';

export const getUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Không thể tự khóa tài khoản quản trị đang đăng nhập!',
      });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng!' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
};

export const getStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalCandidates,
      totalRecruiters,
      totalAdmins,
      totalJobs,
      openJobs,
      totalApplications,
      appStatusAgg,
      categoryAgg,
      tasks,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'recruiter' }),
      User.countDocuments({ role: 'admin' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'open' }),
      Application.countDocuments(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Job.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      InterviewTask.find().select('submissions'),
    ]);

    const statusBreakdown = {
      pending: 0,
      interview: 0,
      accepted: 0,
      rejected: 0,
    };
    appStatusAgg.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(statusBreakdown, item._id)) {
        statusBreakdown[item._id] = item.count;
      }
    });

    const totalSubmissions = tasks.reduce(
      (sum, t) => sum + (t.submissions?.length || 0),
      0
    );

    return res.json({
      stats: {
        totalUsers,
        activeUsers,
        lockedUsers: totalUsers - activeUsers,
        totalCandidates,
        totalRecruiters,
        totalAdmins,
        totalJobs,
        openJobs,
        closedJobs: totalJobs - openJobs,
        totalApplications,
        statusBreakdown,
        totalTasks: tasks.length,
        totalSubmissions,
        jobsByCategory: categoryAgg.map((c) => ({
          category: c._id,
          count: c.count,
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
};
