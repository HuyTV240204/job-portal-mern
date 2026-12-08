import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { JOB_CATEGORIES, JOB_LOCATIONS, JOB_TYPES } from '../../mock/mockData';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDateInput } from '../../utils/format';

export default function JobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: JOB_CATEGORIES[0],
    location: JOB_LOCATIONS[0],
    salaryRange: '',
    jobType: 'Full-time',
    deadline: '',
    status: 'open',
    description: '',
    requirements: '',
  });

  useEffect(() => {
    if (!isEdit) return;
    jobService
      .getJobById(id)
      .then((res) => {
        const job = res.job || res;
        setForm({
          title: job.title || '',
          category: job.category || JOB_CATEGORIES[0],
          location: job.location || JOB_LOCATIONS[0],
          salaryRange: job.salaryRange || '',
          jobType: job.jobType || 'Full-time',
          deadline: formatDateInput(job.deadline),
          status: job.status || 'open',
          description: job.description || '',
          requirements: job.requirements || '',
        });
      })
      .catch((err) => {
        showToast(err.message || 'Không thể tải thông tin tin tuyển dụng', 'error');
        navigate('/recruiter/jobs');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, showToast]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        deadline: new Date(form.deadline).toISOString(),
      };
      if (isEdit) {
        await jobService.updateJob(id, payload);
        showToast('Cập nhật tin tuyển dụng thành công!', 'success');
      } else {
        await jobService.createJob(payload);
        showToast('Đăng tin tuyển dụng mới thành công!', 'success');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      showToast(err.message || 'Lưu tin tuyển dụng thất bại!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Đang tải dữ liệu tin tuyển dụng..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách tin
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          {isEdit ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Tiêu đề vị trí tuyển dụng *
          </label>
          <input
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="VD: Frontend ReactJS Developer (Fresher / Junior)"
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Ngành nghề *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Địa điểm làm việc *
            </label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              {JOB_LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Mức lương *
            </label>
            <input
              name="salaryRange"
              required
              value={form.salaryRange}
              onChange={handleChange}
              placeholder="VD: 15 - 22 triệu VNĐ"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Hình thức làm việc *
            </label>
            <select
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Hạn nộp hồ sơ *
            </label>
            <input
              type="date"
              name="deadline"
              required
              value={form.deadline}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {isEdit && (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Trạng thái tin
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 sm:w-56"
            >
              <option value="open">Đang mở tuyển (open)</option>
              <option value="closed">Đã đóng (closed)</option>
            </select>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Mô tả công việc *
          </label>
          <textarea
            name="description"
            required
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Mô tả chi tiết trách nhiệm, môi trường làm việc, dự án tham gia..."
            className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Yêu cầu ứng viên *
          </label>
          <textarea
            name="requirements"
            required
            rows={4}
            value={form.requirements}
            onChange={handleChange}
            placeholder="Kỹ năng chuyên môn, số năm kinh nghiệm, bằng cấp hoặc công nghệ yêu cầu..."
            className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/recruiter/jobs"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {submitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Đăng tin ngay'}
          </button>
        </div>
      </form>
    </div>
  );
}
