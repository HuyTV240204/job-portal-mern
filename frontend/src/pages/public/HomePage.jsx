import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Briefcase,
  FileCheck2,
  ClipboardCheck,
  ShieldCheck,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { JOB_CATEGORIES, JOB_LOCATIONS } from '../../mock/mockData';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    jobService
      .getJobs({ status: 'open' })
      .then((res) => {
        if (active) setJobs((res.jobs || res || []).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location) params.set('location', location);
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              Nền tảng Tuyển dụng & Đánh giá Năng lực MERN Stack
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Tìm công việc mơ ước, kết nối trực tiếp nhà tuyển dụng
            </h1>
            <p className="mt-4 text-base text-indigo-100/80 sm:text-lg">
              Khám phá hàng loạt vị trí IT, Thiết kế, Marketing và Dữ liệu. Nộp CV PDF trực tuyến,
              làm bài test kỹ năng và theo dõi kết quả minh bạch.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-9 flex max-w-4xl flex-col gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow-2xl sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Vị trí tuyển dụng, kỹ năng, tên công ty..."
                className="w-full rounded-xl py-3 pl-11 pr-4 text-sm outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="relative sm:w-56 sm:border-l sm:border-slate-200 sm:pl-2">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 sm:left-4" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full appearance-none rounded-xl bg-transparent py-3 pl-11 pr-6 text-sm outline-none"
              >
                <option value="">Tất cả địa điểm</option>
                {JOB_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Search className="h-4 w-4" />
              Tìm việc ngay
            </button>
          </form>

          {/* Quick Category Pills */}
          <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-indigo-200/80">Ngành hot:</span>
            {JOB_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/jobs?category=${encodeURIComponent(cat)}`}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 transition hover:bg-white/20"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: FileCheck2,
              title: 'Nộp CV PDF nhanh chóng',
              desc: 'Ứng tuyển chỉ với 1 lần tải CV và thư giới thiệu, theo dõi trạng thái hồ sơ theo thời gian thực.',
            },
            {
              icon: ClipboardCheck,
              title: 'Bài test năng lực trực tuyến',
              desc: 'Nhà tuyển dụng giao bài tập kỹ thuật và chấm điểm minh bạch ngay trên hệ thống.',
            },
            {
              icon: ShieldCheck,
              title: 'Phân quyền 3 vai trò rõ ràng',
              desc: 'Không gian làm việc chuyên biệt cho Ứng viên, Nhà tuyển dụng và Quản trị viên.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Việc làm mới nhất</h2>
            <p className="mt-1 text-sm text-slate-500">
              Các vị trí đang mở tuyển dụng từ những công ty uy tín
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Xem tất cả
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Hiện chưa có tin tuyển dụng nào đang mở.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}

        {/* CTA Banner */}
        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl bg-indigo-600 px-8 py-10 text-white sm:flex-row">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-200">
              <Briefcase className="h-4 w-4" />
              Dành cho Nhà tuyển dụng
            </div>
            <h3 className="mt-2 text-2xl font-extrabold">
              Đăng tin tuyển dụng & tìm kiếm nhân tài ngay hôm nay
            </h3>
            <p className="mt-1 text-sm text-indigo-100">
              Quản lý hồ sơ ứng viên, xem CV PDF và chấm điểm bài test trong một nền tảng duy nhất.
            </p>
          </div>
          <Link
            to="/register"
            className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            Đăng ký tài khoản
          </Link>
        </div>
      </section>
    </div>
  );
}
