import axiosClient, { USE_MOCK } from './axiosClient';
import {
  delay,
  getCurrentMockUser,
  loadMockDb,
  populateTask,
  saveMockDb,
} from '../mock/mockData';

export const taskService = {
  async getTasksByJob(jobId) {
    if (!USE_MOCK) {
      return axiosClient.get(`/tasks/job/${jobId}`);
    }

    await delay(150);
    const db = loadMockDb();
    const tasks = db.tasks
      .filter((t) => t.jobId === jobId)
      .map((t) => populateTask(db, t))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { tasks };
  },

  async getMyCandidateTasks() {
    if (!USE_MOCK) {
      return axiosClient.get('/tasks/my-tasks');
    }

    await delay(160);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user) throw new Error('Vui lòng đăng nhập!');

    const appliedJobIds = new Set(
      db.applications.filter((a) => a.candidateId === user._id).map((a) => a.jobId)
    );

    const tasks = db.tasks
      .filter((t) => appliedJobIds.has(t.jobId))
      .map((t) => populateTask(db, t))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { tasks };
  },

  async getRecruiterTasks() {
    if (!USE_MOCK) {
      return axiosClient.get('/tasks/recruiter');
    }

    await delay(160);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user) throw new Error('Vui lòng đăng nhập!');

    const myJobIds = new Set(
      db.jobs.filter((j) => j.recruiterId === user._id).map((j) => j._id)
    );

    const tasks = db.tasks
      .filter((t) => myJobIds.has(t.jobId))
      .map((t) => populateTask(db, t))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { tasks };
  },

  async createTask(jobId, { title, instructions, dueDate }) {
    if (!USE_MOCK) {
      return axiosClient.post(`/tasks/job/${jobId}`, {
        title,
        instructions,
        dueDate,
      });
    }

    await delay(200);
    const db = loadMockDb();
    const newTask = {
      _id: `task_${Date.now()}`,
      jobId,
      title: title.trim(),
      instructions: instructions.trim(),
      dueDate: dueDate || null,
      submissions: [],
      createdAt: new Date().toISOString(),
    };

    db.tasks.unshift(newTask);
    saveMockDb(db);
    return { task: populateTask(db, newTask) };
  },

  async submitTask(taskId, { submissionUrl, note }) {
    if (!USE_MOCK) {
      return axiosClient.post(`/tasks/${taskId}/submit`, {
        submissionUrl,
        note,
      });
    }

    await delay(200);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user || user.role !== 'candidate') {
      throw new Error('Chỉ ứng viên mới có thể nộp bài test!');
    }

    const idx = db.tasks.findIndex((t) => t._id === taskId);
    if (idx === -1) throw new Error('Không tìm thấy bài test!');

    const existingIdx = db.tasks[idx].submissions.findIndex(
      (s) => s.candidateId === user._id
    );

    if (existingIdx !== -1) {
      db.tasks[idx].submissions[existingIdx] = {
        ...db.tasks[idx].submissions[existingIdx],
        submissionUrl: submissionUrl.trim(),
        note: (note || '').trim(),
        submittedAt: new Date().toISOString(),
      };
    } else {
      db.tasks[idx].submissions.push({
        _id: `sub_${Date.now()}`,
        candidateId: user._id,
        submissionUrl: submissionUrl.trim(),
        note: (note || '').trim(),
        grade: null,
        submittedAt: new Date().toISOString(),
      });
    }

    saveMockDb(db);
    return { task: populateTask(db, db.tasks[idx]) };
  },

  async gradeSubmission(taskId, submissionId, { grade }) {
    if (!USE_MOCK) {
      return axiosClient.put(`/tasks/${taskId}/grade/${submissionId}`, { grade });
    }

    await delay(180);
    const db = loadMockDb();
    const taskIdx = db.tasks.findIndex((t) => t._id === taskId);
    if (taskIdx === -1) throw new Error('Không tìm thấy bài test!');

    const subIdx = db.tasks[taskIdx].submissions.findIndex(
      (s) => s._id === submissionId
    );
    if (subIdx === -1) throw new Error('Không tìm thấy bài nộp!');

    db.tasks[taskIdx].submissions[subIdx].grade = Number(grade);
    saveMockDb(db);
    return { task: populateTask(db, db.tasks[taskIdx]) };
  },
};
