import axiosClient, { USE_MOCK } from './axiosClient';
import {
  delay,
  getCurrentMockUser,
  loadMockDb,
  sanitizeUser,
  saveMockDb,
} from '../mock/mockData';

export const adminService = {
  async getUsers() {
    if (!USE_MOCK) {
      return axiosClient.get('/admin/users');
    }

    await delay(160);
    const db = loadMockDb();
    const users = db.users
      .map(sanitizeUser)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { users };
  },

  async toggleUserStatus(userId) {
    if (!USE_MOCK) {
      return axiosClient.patch(`/admin/users/${userId}/toggle-status`);
    }

    await delay(180);
    const db = loadMockDb();
    const currentUser = getCurrentMockUser(db);
    if (currentUser?._id === userId) {
      throw new Error('Không thể tự khóa tài khoản quản trị đang đăng nhập!');
    }

    const idx = db.users.findIndex((u) => u._id === userId);
    if (idx === -1) throw new Error('Không tìm thấy người dùng!');

    db.users[idx].isActive = !db.users[idx].isActive;
    saveMockDb(db);
    return { user: sanitizeUser(db.users[idx]) };
  },

  async getStats() {
    if (!USE_MOCK) {
      return axiosClient.get('/admin/stats');
    }

    await delay(160);
    const db = loadMockDb();

    const totalUsers = db.users.length;
    const activeUsers = db.users.filter((u) => u.isActive).length;
    const lockedUsers = totalUsers - activeUsers;
    const totalCandidates = db.users.filter((u) => u.role === 'candidate').length;
    const totalRecruiters = db.users.filter((u) => u.role === 'recruiter').length;
    const totalAdmins = db.users.filter((u) => u.role === 'admin').length;

    const totalJobs = db.jobs.length;
    const openJobs = db.jobs.filter((j) => j.status === 'open').length;
    const closedJobs = totalJobs - openJobs;

    const totalApplications = db.applications.length;
    const statusBreakdown = {
      pending: db.applications.filter((a) => a.status === 'pending').length,
      interview: db.applications.filter((a) => a.status === 'interview').length,
      accepted: db.applications.filter((a) => a.status === 'accepted').length,
      rejected: db.applications.filter((a) => a.status === 'rejected').length,
    };

    const totalTasks = db.tasks.length;
    const totalSubmissions = db.tasks.reduce(
      (sum, t) => sum + (t.submissions?.length || 0),
      0
    );

    const categoryMap = {};
    db.jobs.forEach((j) => {
      categoryMap[j.category] = (categoryMap[j.category] || 0) + 1;
    });
    const jobsByCategory = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return {
      stats: {
        totalUsers,
        activeUsers,
        lockedUsers,
        totalCandidates,
        totalRecruiters,
        totalAdmins,
        totalJobs,
        openJobs,
        closedJobs,
        totalApplications,
        statusBreakdown,
        totalTasks,
        totalSubmissions,
        jobsByCategory,
      },
    };
  },
};
