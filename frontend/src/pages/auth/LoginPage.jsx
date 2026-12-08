import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, Mail, Lock, LogIn, Sparkles } from 'lucide-react';
import { useAuth, getDefaultRouteByRole } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { USE_MOCK } from '../../services/axiosClient';
import { DEMO_ACCOUNTS } from '../../mock/mockData';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      showToast(`Chào mừng ${user.fullName} quay trở lại!`, 'success');
      const target = location.state?.from?.pathname || getDefaultRouteByRole(user.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại!');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xs">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Đăng nhập</h1>
              <p className="text-sm text-slate-500">
                Truy cập hệ thống tuyển dụng JobPortal VN
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Chưa có tài khoản?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-slate-900 p-7 text-white shadow-sm lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5" />
              {USE_MOCK ? 'Tài khoản Demo 3 Roles (Mock Data)' : 'Phân quyền 3 Vai trò JWT'}
            </div>
            <h2 className="mt-4 text-xl font-bold">
              Trải nghiệm nhanh theo từng vai trò
            </h2>
            <p className="mt-1.5 text-sm text-indigo-100/80">
              Bấm chọn một tài khoản bên dưới để tự điền thông tin đăng nhập kiểm thử.
            </p>

            <div className="mt-5 space-y-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left transition hover:border-white/30 hover:bg-white/15"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{acc.label}</span>
                    <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[11px] text-indigo-100">
                      {acc.role}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-indigo-100/90">
                    {acc.email} / {acc.password}
                  </p>
                  <p className="mt-1 text-xs text-indigo-200/80">{acc.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-xs text-indigo-200/70">
            Mẹo test khóa tài khoản: thử đăng nhập <code>tung.locked@gmail.com</code> (mật khẩu{' '}
            <code>password123</code>) để kiểm tra lỗi 403.
          </p>
        </div>
      </div>
    </div>
  );
}
