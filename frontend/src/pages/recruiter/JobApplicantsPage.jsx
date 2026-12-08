import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Award,
  Users,
  CheckCircle2,
  Mail,
  Phone,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { getFileUrl, USE_MOCK } from '../../services/axiosClient';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

export default function JobApplicantsPage() {
  const { id: jobId } = useParams();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [evaluating, setEvaluating] = useState(null);
  const [evalForm, setEvalForm] = useState({
    status: 'pending',
    score: '',
    feedback: '',
  });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobRes, appRes] = await Promise.all([
        jobService.getJobById(jobId),
        applicationService.getJobApplications(jobId),
      ]);
      setJob(jobRes.job || jobRes);
      setApplications(appRes.applications || appRes || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách ứng viên', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [jobId]);

  const openEvaluate = (app) => {
    setEvaluating(app);
    setEvalForm({
      status: app.status || 'pending',
      score: app.score ?? '',
      feedback: app.feedback || '',
    });
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await applicationService.evaluateApplication(evaluating._id, evalForm);
      showToast('Đã cập nhật đánh giá hồ sơ ứng viên!', 'success');
      setEvaluating(null);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Cập nhật đánh giá thất bại!', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Đang tải danh sách ứng viên..." />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách tin tuyển dụng
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Hồ sơ ứng viên — {job?.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tổng cộng <strong>{applications.length}</strong> ứng viên đã nộp CV vào vị trí này
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Chưa có ứng viên nào nộp đơn"
          description="Khi có ứng viên ứng tuyển kèm file CV PDF, danh sách sẽ hiển thị tại đây để bạn đánh giá."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const candidate = app.candidateId || {};
            const cvName = app.cvUrl?.split('/').pop() || 'CV.pdf';

            return (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {candidate.fullName || 'Ứng viên'}
                      </h2>
                      <StatusBadge status={app.status} />
                      {app.score !== null && app.score !== undefined && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                          <Award className="h-3.5 w-3.5" />
                          {app.score}/100 điểm
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" />
                        {candidate.email}
                      </span>
                      {candidate.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          {candidate.phone}
                        </span>
                      )}
                      <span>Nộp ngày: {formatDate(app.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {USE_MOCK ? (
                      <button
                        type="button"
                        onClick={() =>
                          showToast(
                            `Mock Mode: File CV là "${cvName}". Khi nối Backend sẽ mở trực tiếp PDF từ /uploads.`,
                            'info'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="h-4 w-4 text-indigo-600" />
                        {cvName}
                      </button>
                    ) : (
                      <a
                        href={getFileUrl(app.cvUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="h-4 w-4 text-indigo-600" />
                        Xem / Tải CV
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => openEvaluate(app)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Đánh giá & Chấm điểm
                    </button>
                  </div>
                </div>

                {app.coverLetter && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-700">Cover Letter:</strong> {app.coverLetter}
                  </p>
                )}

                {app.feedback && (
                  <p className="mt-2.5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-900">
                    <strong>Nhận xét đã gửi:</strong> {app.feedback}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Evaluate Modal */}
      <Modal
        isOpen={Boolean(evaluating)}
        onClose={() => setEvaluating(null)}
        title="Đánh giá hồ sơ ứng viên"
        subtitle={evaluating?.candidateId?.fullName}
      >
        <form onSubmit={handleSaveEvaluation} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Trạng thái hồ sơ
              </label>
              <select
                value={evalForm.status}
                onChange={(e) => setEvalForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option value="pending">Chờ duyệt (pending)</option>
                <option value="interview">Mời phỏng vấn (interview)</option>
                <option value="accepted">Trúng tuyển (accepted)</option>
                <option value="rejected">Từ chối (rejected)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Điểm đánh giá (0 - 100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={evalForm.score}
                onChange={(e) => setEvalForm((p) => ({ ...p, score: e.target.value }))}
                placeholder="VD: 85"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Nhận xét / Lịch hẹn phỏng vấn
            </label>
            <textarea
              rows={4}
              value={evalForm.feedback}
              onChange={(e) => setEvalForm((p) => ({ ...p, feedback: e.target.value }))}
              placeholder="Nhập nhận xét hồ sơ hoặc thông báo thời gian/link phỏng vấn..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEvaluating(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu đánh giá'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
