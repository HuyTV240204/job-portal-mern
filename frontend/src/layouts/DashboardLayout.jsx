import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  ClipboardCheck,
  PlusCircle,
  Users,
  BarChart3,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  RotateCcw,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { USE_MOCK } from '../services/axiosClient';
import { resetMockDb } from '../mock/mockData';
import StatusBadge from '../components/StatusBadge';

const MENU_BY_ROLE = {
  candidate: [
    { to: '/candidate/applications', label: 'Đơn đã ứng tuyển', icon: FileText },
    { to: '/candidate/tasks', label: 'Bài test năng lực', icon: ClipboardCheck },
  ],
  recruiter: [
    { to: '/recruiter/jobs', label: 'Tin tuyển dụng của tôi', icon: Briefcase },
    { to: '/recruiter/jobs/new', label: 'Đăng tin mới', icon: PlusCircle },
    { to: '/recruiter/tasks', label: 'Bài test & Chấm điểm', icon: ClipboardCheck },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Thống kê tổng quan', icon: BarChart3 },
    { to: '/admin/users', label: 'Quản lý người dùng', icon: Users },
    { to: '/admin/jobs', label: 'Quản lý tin tuyển dụng', icon: ShieldAlert },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = MENU_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetMockDb();
    showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!', 'info');
    window.location.reload();
  };

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-600 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              JobPortal<span className="text-indigo-600">VN</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <p className="truncate text-sm font-bold text-slate-900">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={user?.role} />
            {user?.companyName && (
              <span className="truncate text-xs font-medium text-slate-500">
                • {user.companyName}
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/recruiter/jobs'}
                onClick={() => setSidebarOpen(false)}
                className={linkCls}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-3">
          <Link
            to="/jobs"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Xem trang việc làm
          </Link>

          {USE_MOCK && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset dữ liệu mẫu
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Mở thanh điều hướng"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700">
              Không gian làm việc
            </span>
          </div>

          {USE_MOCK && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <FlaskConical className="h-3.5 w-3.5" />
              Mock Data Mode
            </span>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
