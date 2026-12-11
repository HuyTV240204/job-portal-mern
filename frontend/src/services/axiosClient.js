import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Mặc định gọi API thật; chỉ bật Mock khi đặt VITE_USE_MOCK=true trong frontend/.env
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const getFileUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
    return url;
  }
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${BACKEND_ORIGIN}${normalized}`;
};

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Tự động đính kèm JWT Bearer Token vào mọi request
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Xử lý lỗi tập trung (401 hết hạn token / 403 tài khoản bị khóa)
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Đã xảy ra lỗi kết nối tới máy chủ.';

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail: { message } }));
    }

    return Promise.reject(new Error(message));
  }
);

export default axiosClient;
