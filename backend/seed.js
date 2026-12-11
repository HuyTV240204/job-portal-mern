import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Job from './models/Job.js';
import Application from './models/Application.js';
import InterviewTask from './models/InterviewTask.js';

const seed = async () => {
  await connectDB();

  console.log('Đang xóa dữ liệu cũ...');
  await Promise.all([
    User.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    InterviewTask.deleteMany({}),
  ]);

  const hashedPassword = await bcrypt.hash('password123', 10);

  const [admin, recruiter1, recruiter2, candidate1, candidate2] = await User.insertMany([
    {
      fullName: 'Quản trị viên Hệ thống',
      email: 'admin@jobportal.vn',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      companyName: 'JobPortal VN',
      phone: '0901000001',
    },
    {
      fullName: 'Nguyễn Minh Quân',
      email: 'recruiter@techviet.vn',
      password: hashedPassword,
      role: 'recruiter',
      isActive: true,
      companyName: 'TechViet Solutions',
      phone: '0902111222',
    },
    {
      fullName: 'Lê Thu Hà',
      email: 'hr@cloudnova.vn',
      password: hashedPassword,
      role: 'recruiter',
      isActive: true,
      companyName: 'CloudNova Digital',
      phone: '0903222333',
    },
    {
      fullName: 'Trần Nguyên Khoa',
      email: 'candidate@gmail.com',
      password: hashedPassword,
      role: 'candidate',
      isActive: true,
      phone: '0912345678',
    },
    {
      fullName: 'Phạm Hoàng Anh',
      email: 'hoanganh.dev@gmail.com',
      password: hashedPassword,
      role: 'candidate',
      isActive: true,
      phone: '0987654321',
    },
    {
      fullName: 'Đỗ Thanh Tùng',
      email: 'tung.locked@gmail.com',
      password: hashedPassword,
      role: 'candidate',
      isActive: false,
      phone: '0977123456',
    },
  ]);

  const jobs = await Job.insertMany([
    {
      title: 'Frontend ReactJS Developer (Fresher / Junior)',
      description:
        'Tham gia phát triển giao diện web hiện đại sử dụng ReactJS, Tailwind CSS và RESTful API trong đội ngũ Agile.',
      requirements:
        '- Nắm vững HTML5, CSS3, JavaScript ES6+, React Hooks và React Router.\n- Có kinh nghiệm với Axios, REST API và Git.\n- Ưu tiên biết Tailwind CSS.',
      category: 'IT / Phần mềm',
      location: 'TP. Hồ Chí Minh',
      salaryRange: '15 - 22 triệu VNĐ',
      jobType: 'Full-time',
      deadline: new Date('2027-01-30'),
      status: 'open',
      recruiterId: recruiter1._id,
    },
    {
      title: 'Backend Node.js / Express Developer',
      description:
        'Thiết kế và phát triển hệ thống RESTful API hiệu năng cao trên nền tảng Node.js, Express.js và MongoDB.',
      requirements:
        '- Thành thạo Node.js, Express.js, Mongoose / MongoDB.\n- Hiểu rõ JWT, RBAC và xử lý upload file.',
      category: 'IT / Phần mềm',
      location: 'Hà Nội',
      salaryRange: '18 - 28 triệu VNĐ',
      jobType: 'Full-time',
      deadline: new Date('2027-02-15'),
      status: 'open',
      recruiterId: recruiter1._id,
    },
    {
      title: 'Thực tập sinh Fullstack MERN Stack',
      description:
        'Cơ hội thực chiến cùng đội ngũ Senior phát triển ứng dụng web doanh nghiệp với trợ cấp hàng tháng và cơ hội lên chính thức.',
      requirements:
        '- Sinh viên năm 3, năm 4 CNTT.\n- Đã từng làm đồ án MERN Stack.',
      category: 'IT / Phần mềm',
      location: 'TP. Hồ Chí Minh',
      salaryRange: '5 - 8 triệu VNĐ',
      jobType: 'Internship',
      deadline: new Date('2027-01-20'),
      status: 'open',
      recruiterId: recruiter1._id,
    },
    {
      title: 'UI/UX Product Designer (Web & Mobile)',
      description:
        'Xây dựng wireframe, prototype và Design System trên Figma cho hệ sinh thái ứng dụng tuyển dụng.',
      requirements:
        '- Thành thạo Figma, Auto Layout.\n- Có Portfolio ít nhất 2 dự án Web/Mobile.',
      category: 'Thiết kế UI/UX',
      location: 'Remote',
      salaryRange: '16 - 25 triệu VNĐ',
      jobType: 'Remote',
      deadline: new Date('2027-02-10'),
      status: 'open',
      recruiterId: recruiter2._id,
    },
    {
      title: 'Chuyên viên Digital Marketing (Performance)',
      description:
        'Lập kế hoạch và tối ưu chiến dịch quảng cáo đa kênh Facebook Ads, Google Ads, TikTok Ads.',
      requirements:
        '- Có ít nhất 1 năm kinh nghiệm chạy quảng cáo chuyển đổi.\n- Thành thạo GA4, Meta Business Suite.',
      category: 'Marketing / Truyền thông',
      location: 'Đà Nẵng',
      salaryRange: '12 - 18 triệu VNĐ',
      jobType: 'Full-time',
      deadline: new Date('2027-01-25'),
      status: 'open',
      recruiterId: recruiter2._id,
    },
  ]);

  await Application.insertMany([
    {
      jobId: jobs[0]._id,
      candidateId: candidate1._id,
      cvUrl: '/uploads/CV_TranNguyenKhoa_Frontend.pdf',
      coverLetter:
        'Em có kinh nghiệm xây dựng các dự án ReactJS, Tailwind CSS và MERN Stack.',
      status: 'interview',
      score: 88,
      feedback: 'Hồ sơ rất tốt. Mời bạn hoàn thành bài test ReactJS vòng 1.',
    },
    {
      jobId: jobs[2]._id,
      candidateId: candidate1._id,
      cvUrl: '/uploads/CV_TranNguyenKhoa_MERN.pdf',
      coverLetter: 'Em mong muốn tìm môi trường thực tập MERN Stack chuyên nghiệp.',
      status: 'pending',
    },
    {
      jobId: jobs[0]._id,
      candidateId: candidate2._id,
      cvUrl: '/uploads/CV_PhamHoangAnh_React.pdf',
      coverLetter: 'Tôi có 1 năm kinh nghiệm phát triển SPA với React và TypeScript.',
      status: 'accepted',
      score: 94,
      feedback: 'Kỹ năng vững, bài test xuất sắc. Chào mừng gia nhập TechViet!',
    },
  ]);

  await InterviewTask.insertMany([
    {
      jobId: jobs[0]._id,
      title: 'Bài test kỹ thuật ReactJS vòng 1: Trang lọc sản phẩm',
      instructions:
        'Xây dựng mini app ReactJS + Tailwind CSS hiển thị danh sách sản phẩm có tìm kiếm, lọc theo danh mục và lưu giỏ hàng bằng localStorage. Gửi link GitHub Public.',
      dueDate: new Date('2026-12-25'),
      submissions: [
        {
          candidateId: candidate2._id,
          submissionUrl: 'https://github.com/hoanganh-dev/react-product-filter-test',
          note: 'Đã hoàn thành đầy đủ chức năng lọc và responsive.',
          grade: 95,
        },
      ],
    },
    {
      jobId: jobs[2]._id,
      title: 'Bài tập nền tảng JavaScript & REST API',
      instructions:
        'Gọi API công khai hiển thị danh sách người dùng và chi tiết từng người dùng, có xử lý Loading và Error.',
      dueDate: new Date('2026-12-30'),
      submissions: [],
    },
  ]);

  console.log('Seed dữ liệu thành công!');
  console.log('Tài khoản demo (mật khẩu chung: password123):');
  console.log(`- Admin:     ${admin.email}`);
  console.log(`- Recruiter: ${recruiter1.email}`);
  console.log(`- Candidate: ${candidate1.email}`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed lỗi:', err);
  process.exit(1);
});
