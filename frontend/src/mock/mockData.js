const STORAGE_KEY = 'job_portal_mock_db_v1';

export const JOB_CATEGORIES = [
  'IT / Phần mềm',
  'Thiết kế UI/UX',
  'Marketing / Truyền thông',
  'Dữ liệu & AI',
  'Tài chính / Kế toán',
  'Kinh doanh / Sales',
];

export const JOB_LOCATIONS = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Remote',
];

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Remote'];

const buildInitialDb = () => ({
  users: [
    {
      _id: 'user_admin_1',
      fullName: 'Quản trị viên Hệ thống',
      email: 'admin@jobportal.vn',
      password: 'password123',
      role: 'admin',
      isActive: true,
      companyName: 'JobPortal VN',
      phone: '0901000001',
      createdAt: '2026-10-15T08:00:00.000Z',
    },
    {
      _id: 'user_recruiter_1',
      fullName: 'Nguyễn Minh Quân',
      email: 'recruiter@techviet.vn',
      password: 'password123',
      role: 'recruiter',
      isActive: true,
      companyName: 'TechViet Solutions',
      phone: '0902111222',
      createdAt: '2026-10-20T09:30:00.000Z',
    },
    {
      _id: 'user_recruiter_2',
      fullName: 'Lê Thu Hà',
      email: 'hr@cloudnova.vn',
      password: 'password123',
      role: 'recruiter',
      isActive: true,
      companyName: 'CloudNova Digital',
      phone: '0903222333',
      createdAt: '2026-10-25T10:15:00.000Z',
    },
    {
      _id: 'user_candidate_1',
      fullName: 'Trần Nguyên Khoa',
      email: 'candidate@gmail.com',
      password: 'password123',
      role: 'candidate',
      isActive: true,
      companyName: '',
      phone: '0912345678',
      createdAt: '2026-11-01T14:00:00.000Z',
    },
    {
      _id: 'user_candidate_2',
      fullName: 'Phạm Hoàng Anh',
      email: 'hoanganh.dev@gmail.com',
      password: 'password123',
      role: 'candidate',
      isActive: true,
      companyName: '',
      phone: '0987654321',
      createdAt: '2026-11-05T16:20:00.000Z',
    },
    {
      _id: 'user_candidate_3',
      fullName: 'Đỗ Thanh Tùng',
      email: 'tung.locked@gmail.com',
      password: 'password123',
      role: 'candidate',
      isActive: false,
      companyName: '',
      phone: '0977123456',
      createdAt: '2026-11-10T11:00:00.000Z',
    },
  ],
  jobs: [
    {
      _id: 'job_1',
      title: 'Frontend ReactJS Developer (Fresher / Junior)',
      description:
        'Tham gia phát triển giao diện web hiện đại cho các nền tảng SaaS và thương mại điện tử sử dụng ReactJS, Tailwind CSS và RESTful API. Làm việc trực tiếp trong team Agile cùng Product Designer và Backend Engineer.',
      requirements:
        '- Nắm vững HTML5, CSS3, JavaScript (ES6+), React Hooks và React Router.\n- Có kinh nghiệm làm việc với Axios / REST API và Git.\n- Ưu tiên biết Tailwind CSS và tư duy Responsive tốt.\n- Có sản phẩm cá nhân hoặc đồ án MERN Stack là điểm cộng lớn.',
      category: 'IT / Phần mềm',
      location: 'TP. Hồ Chí Minh',
      salaryRange: '15 - 22 triệu VNĐ',
      jobType: 'Full-time',
      deadline: '2027-01-30T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_1',
      createdAt: '2026-11-28T08:00:00.000Z',
    },
    {
      _id: 'job_2',
      title: 'Backend Node.js / Express Developer',
      description:
        'Thiết kế và phát triển hệ thống RESTful API hiệu năng cao trên nền tảng Node.js, Express.js và MongoDB. Tối ưu truy vấn cơ sở dữ liệu, đảm bảo bảo mật JWT và triển khai CI/CD.',
      requirements:
        '- Thành thạo Node.js, Express.js, Mongoose / MongoDB.\n- Hiểu rõ cơ chế xác thực JWT, RBAC và xử lý upload file.\n- Có tư duy viết code sạch, tách lớp Routes / Controllers / Models rõ ràng.\n- Biết Docker hoặc Redis là lợi thế.',
      category: 'IT / Phần mềm',
      location: 'Hà Nội',
      salaryRange: '18 - 28 triệu VNĐ',
      jobType: 'Full-time',
      deadline: '2027-02-15T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_1',
      createdAt: '2026-11-30T09:15:00.000Z',
    },
    {
      _id: 'job_3',
      title: 'Thực tập sinh Fullstack MERN Stack',
      description:
        'Cơ hội thực chiến cùng các anh chị Senior phát triển ứng dụng web doanh nghiệp. Được đào tạo bài bản quy trình Git Flow, Code Review và nhận trợ cấp hàng tháng + cơ hội lên chính thức sau 3 tháng.',
      requirements:
        '- Sinh viên năm 3, năm 4 chuyên ngành CNTT / Kỹ thuật phần mềm.\n- Đã từng xây dựng đồ án môn học với MongoDB, Express, React, Node.\n- Chủ động học hỏi, có thể làm tối thiểu 4 buổi/tuần.',
      category: 'IT / Phần mềm',
      location: 'TP. Hồ Chí Minh',
      salaryRange: '5 - 8 triệu VNĐ',
      jobType: 'Internship',
      deadline: '2027-01-20T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_1',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      _id: 'job_4',
      title: 'UI/UX Product Designer (Web & Mobile)',
      description:
        'Nghiên cứu hành vi người dùng, xây dựng wireframe, prototype và Design System trên Figma cho hệ sinh thái ứng dụng tuyển dụng và giáo dục trực tuyến.',
      requirements:
        '- Thành thạo Figma, Auto Layout và Component System.\n- Có Portfolio thể hiện ít nhất 2 dự án Web App hoặc Mobile App.\n- Biết phối hợp chặt chẽ với Frontend Developer để bàn giao thiết kế chuẩn xác.',
      category: 'Thiết kế UI/UX',
      location: 'Remote',
      salaryRange: '16 - 25 triệu VNĐ',
      jobType: 'Remote',
      deadline: '2027-02-10T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_2',
      createdAt: '2026-12-02T11:30:00.000Z',
    },
    {
      _id: 'job_5',
      title: 'Chuyên viên Digital Marketing (Performance)',
      description:
        'Lập kế hoạch và tối ưu các chiến dịch quảng cáo đa kênh (Facebook Ads, Google Ads, TikTok Ads). Phân tích số liệu chuyển đổi và báo cáo hiệu quả theo tuần.',
      requirements:
        '- Có ít nhất 1 năm kinh nghiệm chạy quảng cáo chuyển đổi.\n- Thành thạo Google Analytics 4, Meta Business Suite.\n- Tư duy phân tích dữ liệu và tối ưu ngân sách tốt.',
      category: 'Marketing / Truyền thông',
      location: 'Đà Nẵng',
      salaryRange: '12 - 18 triệu VNĐ',
      jobType: 'Full-time',
      deadline: '2027-01-25T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_2',
      createdAt: '2026-12-03T08:45:00.000Z',
    },
    {
      _id: 'job_6',
      title: 'Data Analyst (SQL & PowerBI)',
      description:
        'Thu thập, làm sạch và trực quan hóa dữ liệu kinh doanh giúp ban lãnh đạo đưa ra quyết định kịp thời. Xây dựng dashboard tự động theo dõi KPI sản phẩm.',
      requirements:
        '- Thành thạo SQL, Excel nâng cao và PowerBI hoặc Tableau.\n- Biết Python (Pandas) để xử lý dữ liệu là điểm cộng.\n- Kỹ năng trình bày và kể chuyện bằng dữ liệu rõ ràng.',
      category: 'Dữ liệu & AI',
      location: 'Hà Nội',
      salaryRange: '17 - 26 triệu VNĐ',
      jobType: 'Full-time',
      deadline: '2027-02-28T00:00:00.000Z',
      status: 'open',
      recruiterId: 'user_recruiter_2',
      createdAt: '2026-12-04T15:10:00.000Z',
    },
    {
      _id: 'job_7',
      title: 'Cộng tác viên Content & Social Media',
      description:
        'Sáng tạo nội dung bài đăng Facebook, LinkedIn và Blog tuyển dụng ngành công nghệ. Hỗ trợ lên kịch bản video ngắn giới thiệu văn hóa doanh nghiệp.',
      requirements:
        '- Khả năng viết lách mạch lạc, bắt trend nhanh.\n- Biết sử dụng Canva hoặc CapCut cơ bản.\n- Làm việc linh hoạt thời gian, phù hợp sinh viên.',
      category: 'Marketing / Truyền thông',
      location: 'TP. Hồ Chí Minh',
      salaryRange: '4 - 6 triệu VNĐ',
      jobType: 'Part-time',
      deadline: '2026-12-20T00:00:00.000Z',
      status: 'closed',
      recruiterId: 'user_recruiter_1',
      createdAt: '2026-11-18T09:00:00.000Z',
    },
  ],
  applications: [
    {
      _id: 'app_1',
      jobId: 'job_1',
      candidateId: 'user_candidate_1',
      cvUrl: '/uploads/CV_TranNguyenKhoa_Frontend.pdf',
      coverLetter:
        'Em là sinh viên CNTT có kinh nghiệm xây dựng nhiều dự án ReactJS + Tailwind CSS và MERN Stack. Em rất mong muốn được đóng góp cho đội ngũ TechViet Solutions.',
      status: 'interview',
      score: 88,
      feedback:
        'Hồ sơ ấn tượng, dự án thực tế tốt. Mời bạn hoàn thành bài test ReactJS vòng 1 và tham gia phỏng vấn online lúc 14:00 thứ 5.',
      createdAt: '2026-12-02T09:00:00.000Z',
    },
    {
      _id: 'app_2',
      jobId: 'job_3',
      candidateId: 'user_candidate_1',
      cvUrl: '/uploads/CV_TranNguyenKhoa_MERN.pdf',
      coverLetter:
        'Em mong muốn tìm môi trường thực tập MERN Stack chuyên nghiệp để rèn luyện kỹ năng thực tế.',
      status: 'pending',
      score: null,
      feedback: '',
      createdAt: '2026-12-05T14:30:00.000Z',
    },
    {
      _id: 'app_3',
      jobId: 'job_1',
      candidateId: 'user_candidate_2',
      cvUrl: '/uploads/CV_PhamHoangAnh_React.pdf',
      coverLetter:
        'Tôi đã có 1 năm kinh nghiệm phát triển SPA với React, Redux Toolkit và TypeScript.',
      status: 'accepted',
      score: 94,
      feedback:
        'Kỹ năng chuyên môn vững, bài test đạt điểm xuất sắc. Chào mừng bạn gia nhập TechViet!',
      createdAt: '2026-12-01T16:45:00.000Z',
    },
    {
      _id: 'app_4',
      jobId: 'job_4',
      candidateId: 'user_candidate_2',
      cvUrl: '/uploads/CV_PhamHoangAnh_UIUX.pdf',
      coverLetter:
        'Gửi quý công ty Portfolio các dự án thiết kế web và app di động của tôi.',
      status: 'rejected',
      score: 62,
      feedback:
        'Portfolio có tiềm năng nhưng vị trí hiện tại cần ứng viên chuyên sâu hơn về Design System.',
      createdAt: '2026-12-03T10:15:00.000Z',
    },
  ],
  tasks: [
    {
      _id: 'task_1',
      jobId: 'job_1',
      title: 'Bài test kỹ thuật ReactJS vòng 1: Xây dựng trang lọc sản phẩm',
      instructions:
        'Xây dựng 1 mini app ReactJS + Tailwind CSS hiển thị danh sách 20 sản phẩm có tìm kiếm theo từ khóa, lọc theo danh mục và giỏ hàng lưu bằng localStorage. Đẩy code lên GitHub Public và gửi link repository kèm ghi chú.',
      dueDate: '2026-12-20T23:59:00.000Z',
      submissions: [
        {
          _id: 'sub_1',
          candidateId: 'user_candidate_2',
          submissionUrl: 'https://github.com/hoanganh-dev/react-product-filter-test',
          note: 'Em đã hoàn thành đầy đủ tìm kiếm, lọc đa điều kiện và responsive mobile.',
          grade: 95,
          submittedAt: '2026-12-04T19:20:00.000Z',
        },
      ],
      createdAt: '2026-12-02T10:00:00.000Z',
    },
    {
      _id: 'task_2',
      jobId: 'job_3',
      title: 'Bài tập kiểm tra nền tảng JavaScript & REST API',
      instructions:
        'Viết một trang web nhỏ gọi API công khai (JSONPlaceholder hoặc GitHub API) hiển thị danh sách người dùng và chi tiết từng người dùng. Có xử lý trạng thái Loading và Error.',
      dueDate: '2026-12-25T23:59:00.000Z',
      submissions: [],
      createdAt: '2026-12-04T11:00:00.000Z',
    },
  ],
});

export const loadMockDb = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Fallback to initial data
  }
  const initial = buildInitialDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
};

export const saveMockDb = (db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const resetMockDb = () => {
  const initial = buildInitialDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
};

export const delay = (ms = 180) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
};

export const populateJob = (db, job) => {
  if (!job) return null;
  const recruiter = db.users.find((u) => u._id === job.recruiterId);
  const applicationCount = db.applications.filter((a) => a.jobId === job._id).length;
  return {
    ...job,
    recruiterId: recruiter
      ? {
          _id: recruiter._id,
          fullName: recruiter.fullName,
          email: recruiter.email,
          companyName: recruiter.companyName || recruiter.fullName,
          phone: recruiter.phone,
        }
      : job.recruiterId,
    applicationCount,
  };
};

export const populateApplication = (db, app) => {
  const job = db.jobs.find((j) => j._id === app.jobId);
  const candidate = db.users.find((u) => u._id === app.candidateId);
  return {
    ...app,
    jobId: job ? populateJob(db, job) : app.jobId,
    candidateId: candidate ? sanitizeUser(candidate) : app.candidateId,
  };
};

export const populateTask = (db, task) => {
  const job = db.jobs.find((j) => j._id === task.jobId);
  return {
    ...task,
    jobId: job ? populateJob(db, job) : task.jobId,
    submissions: (task.submissions || []).map((sub) => {
      const candidate = db.users.find((u) => u._id === sub.candidateId);
      return {
        ...sub,
        candidateId: candidate ? sanitizeUser(candidate) : sub.candidateId,
      };
    }),
  };
};

export const getCurrentMockUser = (db) => {
  const token = localStorage.getItem('token');
  if (!token || !token.startsWith('mock_token_')) return null;
  const userId = token.replace('mock_token_', '');
  return db.users.find((u) => u._id === userId) || null;
};

export const DEMO_ACCOUNTS = [
  {
    role: 'candidate',
    label: 'Ứng viên',
    email: 'candidate@gmail.com',
    password: 'password123',
    desc: 'Tìm việc, nộp CV PDF, làm bài test',
  },
  {
    role: 'recruiter',
    label: 'Nhà tuyển dụng',
    email: 'recruiter@techviet.vn',
    password: 'password123',
    desc: 'Đăng tin, xem CV, đánh giá & chấm test',
  },
  {
    role: 'admin',
    label: 'Quản trị viên',
    email: 'admin@jobportal.vn',
    password: 'password123',
    desc: 'Thống kê, khóa/mở tài khoản, quản lý tin',
  },
];
