const STATUS_MAP = {
  open: { label: 'Đang tuyển', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  closed: { label: 'Đã đóng', cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
  pending: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  interview: { label: 'Mời phỏng vấn', cls: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20' },
  accepted: { label: 'Trúng tuyển', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  rejected: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  active: { label: 'Hoạt động', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  locked: { label: 'Đã khóa', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  admin: { label: 'Admin', cls: 'bg-purple-50 text-purple-700 ring-purple-600/20' },
  recruiter: { label: 'Nhà tuyển dụng', cls: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  candidate: { label: 'Ứng viên', cls: 'bg-teal-50 text-teal-700 ring-teal-600/20' },
};

export default function StatusBadge({ status, label }) {
  const cfg = STATUS_MAP[status] || {
    label: status || 'N/A',
    cls: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cfg.cls}`}
    >
      {label || cfg.label}
    </span>
  );
}
