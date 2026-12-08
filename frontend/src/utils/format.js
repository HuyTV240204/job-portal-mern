export const formatDate = (dateStr) => {
  if (!dateStr) return 'Không giới hạn';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateInput = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

export const getRoleLabel = (role) => {
  switch (role) {
    case 'admin':
      return 'Quản trị viên';
    case 'recruiter':
      return 'Nhà tuyển dụng';
    case 'candidate':
      return 'Ứng viên';
    default:
      return role || '';
  }
};
