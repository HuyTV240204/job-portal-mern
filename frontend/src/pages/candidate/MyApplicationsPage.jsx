import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  ExternalLink,
  Award,
  MessageSquare,
  Briefcase,
  Search,
} from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { getFileUrl, USE_MOCK } from '../../services/axiosClient';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/format';

export default function MyApplicationsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    applicationService
      .getMyApplications()
      .then((res) => {
        if (active) setApplications(res.applications || res || []);
      })
      .catch((err) => {
        showToast(err.message || 'Không thể tải danh sách hồ sơ đã nộp', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    interview: applications.filter((a) => a.status === 'interview').length,
    accepted: applications.filter((a) => a.status === 'accepted').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Đơn đã ứng tuyển</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi trạng thái hồ sơ, điểm đánh giá và phản hồi từ nhà tuyển dụng
          </p>
        </div>
        <Link
          to="/jobs"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Search className="h-4 w-4" />
          Tìm thêm việc làm
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Tổng đơn đã nộp', value: counts.total, color: 'text-slate-900' },
          { label: 'Đang chờ duyệt', value: counts.pending, color: 'text-amber-600' },
          { label: 'Mời phỏng vấn', value: counts.interview, color: 'text-indigo-600' },
          { label: 'Trúng tuyển', value: counts.accepted, color: 'text-emerald-600' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Đang tải đơn ứng tuyển của bạn..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Bạn chưa ứng tuyển công việc nào"
          description="Hãy khám phá danh sách việc làm đang tuyển và gửi CV đầu tiên của bạn."
          action={
            <Link
              to="/jobs"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Khám phá việc làm
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = app.jobId || {};
            const company =
              job.recruiterId?.companyName || job.recruiterId?.fullName || 'Doanh nghiệp';
            const cvName = app.cvUrl?.split('/').pop() || 'CV.pdf';

            return (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {job.title || 'Tin tuyển dụng'}
                      </Link>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {company} • {job.location} •{' '}
                      <span className="text-emerald-700">{job.salaryRange}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Ngày nộp: {formatDate(app.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {app.score !== null && app.score !== undefined && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                        <Award className="h-4 w-4" />
                        Điểm đánh giá: {app.score}/100
                      </span>
                    )}
                    {USE_MOCK ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                        <FileText className="h-3.5 w-3.5 text-indigo-600" />
                        {cvName}
                      </span>
                    ) : (
                      <a
                        href={getFileUrl(app.cvUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="h-3.5 w-3.5 text-indigo-600" />
                        Xem CV
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {app.coverLetter && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-700">Thư giới thiệu:</strong> {app.coverLetter}
                  </p>
                )}

                {app.feedback && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-sm text-indigo-950">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                        Phản hồi từ Nhà tuyển dụng
                      </p>
                      <p className="mt-0.5 text-sm">{app.feedback}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
