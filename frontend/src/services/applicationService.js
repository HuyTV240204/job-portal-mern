import axiosClient, { USE_MOCK } from './axiosClient';
import {
  delay,
  getCurrentMockUser,
  loadMockDb,
  populateApplication,
  saveMockDb,
} from '../mock/mockData';

export const applicationService = {
  async applyJob(jobId, { cvFile, coverLetter }) {
    if (!USE_MOCK) {
      const formData = new FormData();
      if (cvFile) {
        formData.append('cv', cvFile);
      }
      formData.append('coverLetter', coverLetter || '');
      return axiosClient.post(`/applications/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }

    await delay(250);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user || user.role !== 'candidate') {
      throw new Error('Chỉ ứng viên mới có thể nộp hồ sơ ứng tuyển!');
    }

    const job = db.jobs.find((j) => j._id === jobId);
    if (!job) throw new Error('Tin tuyển dụng không tồn tại!');
    if (job.status !== 'open') {
      throw new Error('Tin tuyển dụng này đã đóng, không nhận thêm hồ sơ.');
    }

    const duplicate = db.applications.find(
      (a) => a.jobId === jobId && a.candidateId === user._id
    );
    if (duplicate) {
      throw new Error('Bạn đã ứng tuyển vào vị trí này trước đó!');
    }

    const safeFileName = cvFile?.name
      ? cvFile.name.replace(/\s+/g, '_')
      : `CV_${user.fullName.replace(/\s+/g, '_')}.pdf`;

    const newApp = {
      _id: `app_${Date.now()}`,
      jobId,
      candidateId: user._id,
      cvUrl: `/uploads/${safeFileName}`,
      coverLetter: (coverLetter || '').trim(),
      status: 'pending',
      score: null,
      feedback: '',
      createdAt: new Date().toISOString(),
    };

    db.applications.unshift(newApp);
    saveMockDb(db);
    return { application: populateApplication(db, newApp) };
  },

  async getMyApplications() {
    if (!USE_MOCK) {
      return axiosClient.get('/applications/my-applications');
    }

    await delay(160);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user) throw new Error('Vui lòng đăng nhập!');

    const applications = db.applications
      .filter((a) => a.candidateId === user._id)
      .map((a) => populateApplication(db, a))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { applications };
  },

  async getJobApplications(jobId) {
    if (!USE_MOCK) {
      return axiosClient.get(`/applications/job/${jobId}`);
    }

    await delay(160);
    const db = loadMockDb();
    const applications = db.applications
      .filter((a) => a.jobId === jobId)
      .map((a) => populateApplication(db, a))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { applications };
  },

  async evaluateApplication(applicationId, { status, score, feedback }) {
    if (!USE_MOCK) {
      return axiosClient.put(`/applications/${applicationId}/evaluate`, {
        status,
        score,
        feedback,
      });
    }

    await delay(200);
    const db = loadMockDb();
    const idx = db.applications.findIndex((a) => a._id === applicationId);
    if (idx === -1) throw new Error('Không tìm thấy hồ sơ ứng tuyển!');

    db.applications[idx] = {
      ...db.applications[idx],
      status: status || db.applications[idx].status,
      score: score === '' || score === null || score === undefined ? null : Number(score),
      feedback: feedback ?? db.applications[idx].feedback,
    };

    saveMockDb(db);
    return { application: populateApplication(db, db.applications[idx]) };
  },
};
