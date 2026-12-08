import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Briefcase } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { JOB_CATEGORIES, JOB_LOCATIONS, JOB_TYPES } from '../../mock/mockData';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function JobListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    jobType: searchParams.get('jobType') || '',
  });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    jobService
      .getJobs(filters)
      .then((res) => {
        if (active) setJobs(res.jobs || res || []);
      })
      .catch(() => {
        if (active) setJobs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    setFilters({ keyword: '', location: '', category: '', jobType: '' });
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilter = Object.values(filters).some(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Khám phá việc làm
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tìm kiếm và lọc nhanh theo từ khóa, địa điểm, ngành nghề và hình thức làm việc
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => updateFilter('keyword', e.target.value)}
              placeholder="Tìm tên vị trí, công ty, kỹ năng..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">Tất cả ngành nghề</option>
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.location}
              onChange={(e) => updateFilter('location', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">Tất cả địa điểm</option>
              {JOB_LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={filters.jobType}
              onChange={(e) => updateFilter('jobType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">Mọi hình thức</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
            Tìm thấy <strong className="text-slate-900">{jobs.length}</strong> tin tuyển dụng
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Job Grid */}
      {loading ? (
        <LoadingSpinner label="Đang tải danh sách việc làm..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Không tìm thấy việc làm phù hợp"
          description="Hãy thử thay đổi từ khóa hoặc xóa bớt tiêu chí lọc để xem thêm nhiều cơ hội hơn."
          action={
            hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Xem toàn bộ việc làm
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
