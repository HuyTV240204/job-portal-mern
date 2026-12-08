import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Banknote,
  Clock,
  Briefcase,
  Send,
  Upload,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const [applyOpen, setApplyOpen] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    jobService
      .getJobById(id)
      .then((res) => {
        if (active) setJob(res.job || res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không tìm thấy tin tuyển dụng');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'candidate') return;
    applicationService
      .getMyApplications()
      .then((res) => {
        const list = res.applications || res || [];
        const matched = list.some((a) => (a.jobId?._id || a.jobId) === id);
        setAlreadyApplied(matched);
      })
      .catch(() => {});
  }, [id, isAuthenticated, user]);

  const handleOpenApply = () => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập tài khoản Ứng viên để ứng tuyển!', 'info');
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    if (user.role !== 'candidate') {
      showToast('Chỉ tài khoản Ứng viên (Candidate) mới có thể nộp hồ sơ!', 'error');
      return;
    }
    setApplyOpen(true);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!cvFile) {
      showToast('Vui lòng chọn file CV định dạng PDF!', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await applicationService.applyJob(id, { cvFile, coverLetter });
      setAlreadyApplied(true);
      setApplyOpen(false);
      setCvFile(null);
      setCoverLetter('');
      showToast('Ứng tuyển thành công! Bạn có thể theo dõi trạng thái trong Bảng điều khiển.', 'success');
    } catch (err) {
      showToast(err.message || 'Ứng tuyển thất bại!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner label="Đang tải chi tiết việc làm..." />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-slate-900">{error || 'Tin tuyển dụng không tồn tại'}</p>
        <Link
          to="/jobs"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách việc làm
        </Link>
      </div>
    );
  }

  const company =
    job.recruiterId?.companyName || job.recruiterId?.fullName || 'Doanh nghiệp đối tác';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách việc làm
      </Link>

      {/* Header Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {job.category}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {job.jobType}
              </span>
              <StatusBadge status={job.status} />
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {job.title}
            </h1>

            <p className="mt-2 flex items-center gap-2 text-base font-semibold text-slate-700">
              <Building2 className="h-5 w-5 text-indigo-600" />
              {company}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2">
            {alreadyApplied ? (
              <Link
                to="/candidate/applications"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Đã ứng tuyển — Xem trạng thái
              </Link>
            ) : job.status !== 'open' ? (
              <button
                type="button"
                disabled
                className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-500"
              >
                Tin tuyển dụng đã đóng
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenApply}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Send className="h-4 w-4" />
                Ứng tuyển ngay
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Mức lương</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <Banknote className="h-4 w-4" />
              {job.salaryRange}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Địa điểm</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-indigo-600" />
              {job.location}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Hình thức</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              {job.jobType}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Hạn nộp hồ sơ</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Clock className="h-4 w-4 text-indigo-600" />
              {formatDate(job.deadline)}
            </p>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">Mô tả công việc</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {job.description}
            </p>

            <h2 className="mt-7 text-lg font-bold text-slate-900">Yêu cầu ứng viên</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {job.requirements}
            </p>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">Thông tin nhà tuyển dụng</h3>
            <div className="mt-4 space-y-2.5 text-sm text-slate-600">
              <p>
                <span className="text-slate-400">Công ty:</span>{' '}
                <strong className="text-slate-900">{company}</strong>
              </p>
              {job.recruiterId?.fullName && (
                <p>
                  <span className="text-slate-400">Người phụ trách:</span>{' '}
                  {job.recruiterId.fullName}
                </p>
              )}
              {job.recruiterId?.email && (
                <p>
                  <span className="text-slate-400">Liên hệ:</span> {job.recruiterId.email}
                </p>
              )}
              <p>
                <span className="text-slate-400">Ngày đăng:</span> {formatDate(job.createdAt)}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Nộp hồ sơ ứng tuyển"
        subtitle={job.title}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Tải lên CV của bạn (PDF) *
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
              {cvFile ? (
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
                  <FileText className="h-5 w-5" />
                  <span>{cvFile.name}</span>
                </div>
              ) : (
                <>
                  <Upload className="h-7 w-7 text-slate-400" />
                  <span className="mt-2 text-sm font-medium text-slate-700">
                    Bấm để chọn file CV (.pdf)
                  </span>
                  <span className="mt-0.5 text-xs text-slate-400">Dung lượng tối đa 5MB</span>
                </>
              )}
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Thư giới thiệu (Cover Letter)
            </label>
            <textarea
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Giới thiệu ngắn gọn về kinh nghiệm, kỹ năng và lý do bạn phù hợp với vị trí này..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setApplyOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ ứng tuyển'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
