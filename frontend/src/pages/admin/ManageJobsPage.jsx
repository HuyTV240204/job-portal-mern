import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, ExternalLink } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { JOB_CATEGORIES } from '../../mock/mockData';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/format';

export default function ManageJobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await jobService.getJobs({});
      setJobs(res.jobs || res || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách tin tuyển dụng', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleDelete = async (job) => {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn tin tuyển dụng "${job.title}"?`)) return;
    try {
      await jobService.deleteJob(job._id);
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
      showToast('Đã xóa tin tuyển dụng khỏi hệ thống!', 'success');
    } catch (err) {
      showToast(err.message || 'Xóa tin thất bại!', 'error');
    }
  };

  const filtered = jobs.filter((j) => {
    const kw = keyword.trim().toLowerCase();
    const matchesKw =
      !kw ||
      j.title?.toLowerCase().includes(kw) ||
      j.recruiterId?.companyName?.toLowerCase().includes(kw);
    const matchesCat = !category || j.category === category;
    return matchesKw && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Quản lý tin tuyển dụng toàn hệ thống
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kiểm duyệt danh mục việc làm và gỡ bỏ tin tuyển dụng vi phạm chính sách
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên công việc hoặc công ty..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 sm:w-56"
        >
          <option value="">Tất cả ngành nghề</option>
          {JOB_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải danh sách tin tuyển dụng..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Tin tuyển dụng</th>
                  <th className="px-5 py-3.5">Công ty / NTD</th>
                  <th className="px-5 py-3.5">Ngành & Địa điểm</th>
                  <th className="px-5 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">{job.title}</p>
                      <p className="text-xs text-emerald-700">{job.salaryRange}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        {job.recruiterId?.companyName || job.recruiterId?.fullName || 'N/A'}
                      </p>
                      <p className="text-slate-400">Hạn: {formatDate(job.deadline)}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p>{job.category}</p>
                      <p className="text-slate-400">{job.location}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Xem
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(job)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                      Không có tin tuyển dụng nào phù hợp.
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
