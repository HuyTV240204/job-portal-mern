import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Users,
  Pencil,
  Trash2,
  Briefcase,
  MapPin,
  Clock,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/format';

export default function RecruiterJobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await jobService.getMyJobs();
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

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await jobService.updateJob(job._id, { status: nextStatus });
      showToast(
        nextStatus === 'open' ? 'Đã mở lại tin tuyển dụng!' : 'Đã đóng tin tuyển dụng!',
        'success'
      );
      await loadJobs();
    } catch (err) {
      showToast(err.message || 'Cập nhật trạng thái thất bại', 'error');
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Bạn có chắc muốn xóa tin "${job.title}" không?`)) return;
    try {
      await jobService.deleteJob(job._id);
      showToast('Đã xóa tin tuyển dụng!', 'success');
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
    } catch (err) {
      showToast(err.message || 'Xóa tin thất bại', 'error');
    }
  };

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0);
  const openCount = jobs.filter((j) => j.status === 'open').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Quản lý tin tuyển dụng
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Đăng tin, chỉnh sửa, đóng/mở và theo dõi hồ sơ ứng viên của công ty bạn
          </p>
        </div>
        <Link
          to="/recruiter/jobs/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Đăng tin tuyển dụng mới
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Tổng tin đã đăng</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{jobs.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Tin đang mở</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{openCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Tổng hồ sơ ứng viên</p>
          <p className="mt-1 text-2xl font-extrabold text-indigo-600">{totalApplicants}</p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải tin tuyển dụng..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Bạn chưa đăng tin tuyển dụng nào"
          description="Tạo tin tuyển dụng đầu tiên để tiếp cận hàng trăm ứng viên tiềm năng."
          action={
            <Link
              to="/recruiter/jobs/new"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Đăng tin ngay
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/jobs/${job._id}`}
                    className="text-base font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {job.title}
                  </Link>
                  <StatusBadge status={job.status} />
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {job.jobType}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-emerald-700">{job.salaryRange}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Hạn: {formatDate(job.deadline)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                >
                  <Users className="h-4 w-4" />
                  Ứng viên ({job.applicationCount ?? 0})
                </Link>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(job)}
                  title={job.status === 'open' ? 'Đóng tin' : 'Mở lại tin'}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {job.status === 'open' ? (
                    <>
                      <ToggleRight className="h-4 w-4 text-emerald-600" />
                      Đóng tin
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-4 w-4 text-slate-400" />
                      Mở lại
                    </>
                  )}
                </button>

                <Link
                  to={`/recruiter/jobs/${job._id}/edit`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Sửa
                </Link>

                <button
                  type="button"
                  onClick={() => handleDelete(job)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
