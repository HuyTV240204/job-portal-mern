import { useEffect, useState } from 'react';
import {
  PlusCircle,
  ClipboardCheck,
  ExternalLink,
  Award,
  Clock,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { taskService } from '../../services/taskService';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

export default function RecruiterTasksPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    jobId: '',
    title: '',
    instructions: '',
    dueDate: '',
  });
  const [creating, setCreating] = useState(false);

  const [grading, setGrading] = useState(null); // { taskId, submission }
  const [gradeValue, setGradeValue] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [jobsRes, tasksRes] = await Promise.all([
        jobService.getMyJobs(),
        taskService.getRecruiterTasks(),
      ]);
      const jobList = jobsRes.jobs || jobsRes || [];
      setJobs(jobList);
      setTasks(tasksRes.tasks || tasksRes || []);
      if (jobList.length > 0 && !taskForm.jobId) {
        setTaskForm((p) => ({ ...p, jobId: jobList[0]._id }));
      }
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách bài test', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.jobId) {
      showToast('Vui lòng chọn tin tuyển dụng!', 'error');
      return;
    }
    setCreating(true);
    try {
      await taskService.createTask(taskForm.jobId, {
        title: taskForm.title,
        instructions: taskForm.instructions,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : null,
      });
      showToast('Đã tạo bài test năng lực mới!', 'success');
      setCreateOpen(false);
      setTaskForm((p) => ({ ...p, title: '', instructions: '', dueDate: '' }));
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Tạo bài test thất bại!', 'error');
    } finally {
      setCreating(false);
    }
  };

  const openGradeModal = (taskId, submission) => {
    setGrading({ taskId, submission });
    setGradeValue(submission.grade ?? '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    setSavingGrade(true);
    try {
      await taskService.gradeSubmission(grading.taskId, grading.submission._id, {
        grade: Number(gradeValue),
      });
      showToast('Đã chấm điểm bài nộp thành công!', 'success');
      setGrading(null);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Chấm điểm thất bại!', 'error');
    } finally {
      setSavingGrade(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Bài test năng lực & Chấm điểm
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Giao bài tập kỹ thuật cho từng vị trí tuyển dụng và chấm điểm bài nộp của ứng viên
          </p>
        </div>

        <button
          type="button"
          disabled={jobs.length === 0}
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
        >
          <PlusCircle className="h-4 w-4" />
          Tạo bài test mới
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải bài test..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Chưa có bài test nào"
          description="Tạo bài test kỹ thuật để đánh giá năng lực ứng viên cho các tin tuyển dụng của bạn."
        />
      ) : (
        <div className="space-y-5">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {task.jobId?.title || 'Tin tuyển dụng'}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{task.title}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    Hạn nộp: {formatDate(task.dueDate)}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {task.submissions?.length || 0} bài nộp
                </span>
              </div>

              <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">
                {task.instructions}
              </p>

              {/* Submissions */}
              <div className="mt-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Danh sách bài nộp của ứng viên
                </h3>
                {!task.submissions || task.submissions.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                    Chưa có ứng viên nào nộp bài cho đề này.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {task.submissions.map((sub) => (
                      <div
                        key={sub._id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900">
                            {sub.candidateId?.fullName || 'Ứng viên'}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({sub.candidateId?.email})
                            </span>
                          </p>
                          <a
                            href={sub.submissionUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 break-all text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            {sub.submissionUrl}
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                          {sub.note && (
                            <p className="mt-1 text-xs text-slate-500">Ghi chú: {sub.note}</p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {sub.grade !== null && sub.grade !== undefined && (
                            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                              <Award className="h-4 w-4" />
                              {sub.grade}/100
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openGradeModal(task._id, sub)}
                            className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            {sub.grade !== null && sub.grade !== undefined
                              ? 'Sửa điểm'
                              : 'Chấm điểm'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tạo bài test năng lực"
        subtitle="Giao bài tập cho ứng viên ứng tuyển vào vị trí của bạn"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Chọn tin tuyển dụng *
            </label>
            <select
              required
              value={taskForm.jobId}
              onChange={(e) => setTaskForm((p) => ({ ...p, jobId: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Tiêu đề bài test *
            </label>
            <input
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="VD: Bài test kỹ thuật ReactJS vòng 1"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Hạn nộp bài
            </label>
            <input
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Đề bài & hướng dẫn chi tiết *
            </label>
            <textarea
              required
              rows={4}
              value={taskForm.instructions}
              onChange={(e) => setTaskForm((p) => ({ ...p, instructions: e.target.value }))}
              placeholder="Mô tả yêu cầu bài tập, định dạng nộp bài (GitHub link / Drive PDF)..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {creating ? 'Đang tạo...' : 'Tạo bài test'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        isOpen={Boolean(grading)}
        onClose={() => setGrading(null)}
        title="Chấm điểm bài nộp"
        subtitle={grading?.submission?.candidateId?.fullName}
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Điểm số (thang 0 – 100) *
            </label>
            <input
              type="number"
              required
              min={0}
              max={100}
              value={gradeValue}
              onChange={(e) => setGradeValue(e.target.value)}
              placeholder="Nhập điểm từ 0 đến 100"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setGrading(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={savingGrade}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingGrade ? 'Đang lưu...' : 'Lưu điểm'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
