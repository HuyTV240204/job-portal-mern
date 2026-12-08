import { useEffect, useState } from 'react';
import { Search, Lock, Unlock } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/format';

export default function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [togglingId, setTogglingId] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers();
      setUsers(res.users || res || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách người dùng', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleStatus = async (targetUser) => {
    setTogglingId(targetUser._id);
    try {
      const res = await adminService.toggleUserStatus(targetUser._id);
      const updated = res.user || { ...targetUser, isActive: !targetUser.isActive };
      setUsers((prev) => prev.map((u) => (u._id === targetUser._id ? updated : u)));
      showToast(
        updated.isActive
          ? `Đã mở khóa tài khoản ${updated.fullName}`
          : `Đã khóa tài khoản ${updated.fullName}`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Thao tác thất bại!', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const kw = keyword.trim().toLowerCase();
    const matchesKeyword =
      !kw ||
      u.fullName?.toLowerCase().includes(kw) ||
      u.email?.toLowerCase().includes(kw) ||
      u.companyName?.toLowerCase().includes(kw);
    return matchesRole && matchesKeyword;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Quản lý người dùng</h1>
        <p className="mt-1 text-sm text-slate-500">
          Theo dõi toàn bộ tài khoản và thực hiện khóa / mở khóa quyền truy cập hệ thống
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo họ tên, email hoặc tên công ty..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 sm:w-52"
        >
          <option value="all">Tất cả vai trò ({users.length})</option>
          <option value="candidate">Ứng viên (candidate)</option>
          <option value="recruiter">Nhà tuyển dụng (recruiter)</option>
          <option value="admin">Quản trị viên (admin)</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải danh sách người dùng..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Người dùng</th>
                  <th className="px-5 py-3.5">Vai trò</th>
                  <th className="px-5 py-3.5">Công ty / SĐT</th>
                  <th className="px-5 py-3.5">Ngày tạo</th>
                  <th className="px-5 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{u.fullName}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={u.role} />
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{u.companyName || '—'}</p>
                        <p className="text-slate-400">{u.phone || ''}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={u.isActive ? 'active' : 'locked'} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isSelf ? (
                          <span className="text-xs font-medium text-slate-400">
                            Tài khoản hiện tại
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={togglingId === u._id}
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              u.isActive
                                ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {u.isActive ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                Khóa tài khoản
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                Mở khóa
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                      Không tìm thấy người dùng phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
