import axiosClient, { USE_MOCK } from './axiosClient';
import {
  delay,
  getCurrentMockUser,
  loadMockDb,
  sanitizeUser,
  saveMockDb,
} from '../mock/mockData';

export const authService = {
  async login({ email, password }) {
    if (!USE_MOCK) {
      return axiosClient.post('/auth/login', { email, password });
    }

    await delay(220);
    const db = loadMockDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!user || user.password !== password) {
      throw new Error('Email hoặc mật khẩu không chính xác!');
    }
    if (!user.isActive) {
      throw new Error('Tài khoản của bạn đã bị Admin khóa!');
    }

    const token = `mock_token_${user._id}`;
    return {
      token,
      user: sanitizeUser(user),
    };
  },

  async register({ fullName, email, password, role, companyName, phone }) {
    if (!USE_MOCK) {
      return axiosClient.post('/auth/register', {
        fullName,
        email,
        password,
        role,
        companyName,
        phone,
      });
    }

    await delay(250);
    const db = loadMockDb();
    const normalizedEmail = email.trim().toLowerCase();

    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Email này đã được đăng ký!');
    }

    const safeRole = role === 'recruiter' ? 'recruiter' : 'candidate';
    const newUser = {
      _id: `user_${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role: safeRole,
      isActive: true,
      companyName: safeRole === 'recruiter' ? (companyName || '').trim() : '',
      phone: (phone || '').trim(),
      createdAt: new Date().toISOString(),
    };

    db.users.unshift(newUser);
    saveMockDb(db);

    const token = `mock_token_${newUser._id}`;
    return {
      token,
      user: sanitizeUser(newUser),
    };
  },

  async getMe() {
    if (!USE_MOCK) {
      return axiosClient.get('/auth/me');
    }

    await delay(120);
    const db = loadMockDb();
    const user = getCurrentMockUser(db);
    if (!user) {
      throw new Error('Token không hợp lệ hoặc đã hết hạn!');
    }
    if (!user.isActive) {
      throw new Error('Tài khoản của bạn đã bị Admin khóa!');
    }
    return { user: sanitizeUser(user) };
  },
};
