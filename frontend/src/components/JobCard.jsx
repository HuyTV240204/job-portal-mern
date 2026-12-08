import { Link } from 'react-router-dom';
import { Building2, MapPin, Banknote, Clock, Briefcase } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

export default function JobCard({ job }) {
  const company =
    job.recruiterId?.companyName || job.recruiterId?.fullName || 'Doanh nghiệp đối tác';

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {job.jobType}
            </span>
            <StatusBadge status={job.status} />
          </div>
        </div>

        <h3 className="mt-4 line-clamp-2 text-base font-bold text-slate-900 transition group-hover:text-indigo-600">
          {job.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{company}</span>
        </p>

        <div className="mt-4 flex flex-wrap gap-y-2 gap-x-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <Banknote className="h-4 w-4 text-emerald-600" />
            {job.salaryRange}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-slate-400" />
            {job.location}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="rounded-md bg-indigo-50/70 px-2 py-0.5 font-medium text-indigo-700">
          {job.category}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          Hạn: {formatDate(job.deadline)}
        </span>
      </div>
    </Link>
  );
}
