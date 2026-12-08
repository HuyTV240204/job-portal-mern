import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  ExternalLink,
  Send,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { taskService } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

export default function CandidateTasksPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getMyCandidateTasks();
      setTasks(res.tasks || res || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách bài test', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const getMySubmission = (task) =>
    (task.submissions || []).find(
      (s) => (s.candidateId?._id || s.candidateId) === user?._id
    );

  const openSubmitModal = (task) => {
    const existing = getMySubmission(task);
    setSelectedTask(task);
    setSubmissionUrl(existing?.submissionUrl || '');
    setNote(existing?.note || '');
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!submissionUrl.trim()) {
      showToast('Vui lòng nhập đường dẫn bài làm (GitHub / Drive / PDF)!', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await taskService.submitTask(selectedTask._id, { submissionUrl, note });
      showToast('Đã nộp bài test thành công!', 'success');
      setSelectedTask(null);
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Nộp bài thất bại!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Bài test năng lực</h1>
        <p className="mt-1 text-sm text-slate-500">
          Danh sách bài tập kỹ thuật được giao cho các vị trí bạn đã ứng tuyển
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải bài test..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Chưa có bài test nào được giao"
          description="Khi nhà tuyển dụng tạo bài test cho công việc bạn đã ứng tuyển, đề bài sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const mySub = getMySubmission(task);
            return (
              <div
                key={task._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <span className="inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {task.jobId?.title || 'Tin tuyển dụng'}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">{task.title}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      Hạn nộp: <strong className="text-slate-700">{formatDate(task.dueDate)}</strong>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {mySub?.grade !== null && mySub?.grade !== undefined && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                        <Award className="h-4 w-4" />
                        Điểm: {mySub.grade}/100
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openSubmitModal(task)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                        mySub
                          ? 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      <Send className="h-4 w-4" />
                      {mySub ? 'Cập nhật bài nộp' : 'Nộp bài test'}
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Đề bài & hướng dẫn
                  </p>
                  <p className="whitespace-pre-line">{task.instructions}</p>
                </div>

                {mySub && (
                  <div className="mt-4 flex flex-col justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        Đã nộp bài lúc {formatDate(mySub.submittedAt)}
                      </p>
                      <a
                        href={mySub.submissionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        {mySub.submissionUrl}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      {mySub.note && (
                        <p className="text-xs text-slate-600">Ghi chú: {mySub.note}</p>
                      )}
                    </div>
                    {mySub.grade === null || mySub.grade === undefined ? (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                        Đang chờ chấm điểm
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title="Nộp bài test năng lực"
        subtitle={selectedTask?.title}
      >
        <form onSubmit={handleSubmitTask} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Link bài làm (GitHub / Google Drive / Live Demo) *
            </label>
            <input
              type="url"
              required
              value={submissionUrl}
              onChange={(e) => setSubmissionUrl(e.target.value)}
              placeholder="https://github.com/username/bai-test"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Ghi chú cho nhà tuyển dụng
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Mô tả ngắn cách chạy hoặc các điểm nổi bật trong bài làm của bạn..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSelectedTask(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang nộp...' : 'Xác nhận nộp bài'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
