import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  FileText,
  ClipboardCheck,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getStats()
      .then((res) => {
        if (active) setStats(res.stats || res);
      })
      .catch((err) => {
        showToast(err.message || 'Không thể tải thống kê hệ thống', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading || !stats) {
    return <LoadingSpinner label="Đang tổng hợp thống kê hệ thống..." />;
  }

  const kpis = [
    {
      label: 'Tổng người dùng',
      value: stats.totalUsers ?? 0,
      sub: `${stats.totalCandidates ?? 0} Ứng viên • ${stats.totalRecruiters ?? 0} NTD`,
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Tin tuyển dụng',
      value: stats.totalJobs ?? 0,
      sub: `${stats.openJobs ?? 0} đang mở • ${stats.closedJobs ?? 0} đã đóng`,
      icon: Briefcase,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Lượt ứng tuyển',
      value: stats.totalApplications ?? 0,
      sub: `${stats.statusBreakdown?.accepted ?? 0} trúng tuyển • ${stats.statusBreakdown?.interview ?? 0} phỏng vấn`,
      icon: FileText,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Bài test năng lực',
      value: stats.totalTasks ?? 0,
      sub: `${stats.totalSubmissions ?? 0} bài đã nộp`,
      icon: ClipboardCheck,
      tone: 'bg-amber-50 text-amber-600',
    },
  ];

  const statusItems = [
    { key: 'pending', label: 'Chờ duyệt', color: 'bg-amber-500' },
    { key: 'interview', label: 'Mời phỏng vấn', color: 'bg-indigo-500' },
    { key: 'accepted', label: 'Trúng tuyển', color: 'bg-emerald-500' },
    { key: 'rejected', label: 'Từ chối', color: 'bg-rose-500' },
  ];

  const totalApps = stats.totalApplications || 1;
  const maxCategoryCount = Math.max(
    ...(stats.jobsByCategory || []).map((c) => c.count),
    1
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Thống kê tổng quan hệ thống
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Giám sát hoạt động người dùng, tin tuyển dụng và hiệu suất ứng tuyển toàn nền tảng
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">{item.value}</p>
              <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Breakdown Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Application status distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            Phân bổ trạng thái hồ sơ ứng tuyển
          </h2>
          <div className="mt-5 space-y-4">
            {statusItems.map((st) => {
              const count = stats.statusBreakdown?.[st.key] ?? 0;
              const pct = Math.round((count / totalApps) * 100);
              return (
                <div key={st.key}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{st.label}</span>
                    <span className="text-slate-500">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${st.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Jobs by category */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            Số lượng việc làm theo ngành nghề
          </h2>
          <div className="mt-5 space-y-4">
            {(stats.jobsByCategory || []).map((cat) => {
              const pct = Math.round((cat.count / maxCategoryCount) * 100);
              return (
                <div key={cat.category}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{cat.category}</span>
                    <span className="text-slate-500">{cat.count} tin</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/admin/users"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Quản lý người dùng</p>
              <p className="text-xs text-slate-500">
                Hiện có <strong>{stats.lockedUsers ?? 0}</strong> tài khoản đang bị khóa
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          to="/admin/jobs"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Kiểm duyệt tin tuyển dụng</p>
              <p className="text-xs text-slate-500">
                Xem và gỡ bỏ các tin tuyển dụng vi phạm trên hệ thống
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
