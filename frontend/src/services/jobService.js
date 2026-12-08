import axiosClient, { USE_MOCK } from './axiosClient';
import {
  delay,
  getCurrentMockUser,
  loadMockDb,
  populateJob,
  saveMockDb,
} from '../mock/mockData';

export const jobService = {
  async getJobs(params = {}) {
    if (!USE_MOCK) {
      return axiosClient.get('/jobs', { params });
    }

    await delay(160);
    const db = loadMockDb();
    const keyword = (params.keyword || '').trim().toLowerCase();
    const location = (params.location || '').trim().toLowerCase();
    const category = (params.category || '').trim().toLowerCase();
    const jobType = (params.jobType || '').trim().toLowerCase();
    const status = (params.status || '').trim().toLowerCase();

    let jobs = db.jobs.map((j) => populateJob(db, j));

    if (keyword) {
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(keyword) ||
          j.description.toLowerCase().includes(keyword) ||
          (j.recruiterId?.companyName || '').toLowerCase().includes(keyword)
      );
    }
    if (location) {
      jobs = jobs.filter((j) => j.location.toLowerCase().includes(location));
    }
    if (category) {
      jobs = jobs.filter((j) => j.category.toLowerCase() === category);
    }
    if (jobType) {
      jobs = jobs.filter((j) => j.jobType.toLowerCase() === jobType);
    }
    if (status) {
      jobs = jobs.filter((j) => j.status.toLowerCase() === status);
    }

    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { jobs };
  },

  async getMyJobs() {
    if (!USE_MOCK) {
      // Hỗ trợ cả endpoint /jobs/my-jobs hoặc fallback /jobs
      return axiosClient.get('/jobs/my-jobs');
    }

    await delay(160);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user) throw new Error('Vui lòng đăng nhập!');

    const jobs = db.jobs
      .filter((j) => j.recruiterId === user._id)
      .map((j) => populateJob(db, j))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { jobs };
  },

  async getJobById(id) {
    if (!USE_MOCK) {
      return axiosClient.get(`/jobs/${id}`);
    }

    await delay(140);
    const db = loadMockDb();
    const job = db.jobs.find((j) => j._id === id);
    if (!job) {
      throw new Error('Không tìm thấy tin tuyển dụng!');
    }
    return { job: populateJob(db, job) };
  },

  async createJob(payload) {
    if (!USE_MOCK) {
      return axiosClient.post('/jobs', payload);
    }

    await delay(200);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user || user.role !== 'recruiter') {
      throw new Error('Chỉ nhà tuyển dụng mới có quyền đăng tin!');
    }

    const newJob = {
      _id: `job_${Date.now()}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      requirements: payload.requirements.trim(),
      category: payload.category,
      location: payload.location,
      salaryRange: payload.salaryRange.trim(),
      jobType: payload.jobType || 'Full-time',
      deadline: payload.deadline,
      status: payload.status || 'open',
      recruiterId: user._id,
      createdAt: new Date().toISOString(),
    };

    db.jobs.unshift(newJob);
    saveMockDb(db);
    return { job: populateJob(db, newJob) };
  },

  async updateJob(id, payload) {
    if (!USE_MOCK) {
      return axiosClient.put(`/jobs/${id}`, payload);
    }

    await delay(180);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    const idx = db.jobs.findIndex((j) => j._id === id);
    if (idx === -1) throw new Error('Không tìm thấy tin tuyển dụng!');

    if (user?.role !== 'admin' && db.jobs[idx].recruiterId !== user?._id) {
      throw new Error('Bạn không có quyền chỉnh sửa tin tuyển dụng này!');
    }

    db.jobs[idx] = {
      ...db.jobs[idx],
      ...payload,
    };
    saveMockDb(db);
    return { job: populateJob(db, db.jobs[idx]) };
  },

  async deleteJob(id) {
    if (!USE_MOCK) {
      return axiosClient.delete(`/jobs/${id}`);
    }

    await delay(180);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    const job = db.jobs.find((j) => j._id === id);
    if (!job) throw new Error('Không tìm thấy tin tuyển dụng!');

    if (user?.role !== 'admin' && job.recruiterId !== user?._id) {
      throw new Error('Bạn không có quyền xóa tin tuyển dụng này!');
    }

    db.jobs = db.jobs.filter((j) => j._id !== id);
    db.applications = db.applications.filter((a) => a.jobId !== id);
    db.tasks = db.tasks.filter((t) => t.jobId !== id);
    saveMockDb(db);
    return { message: 'Đã xóa tin tuyển dụng thành công!' };
  },
};
