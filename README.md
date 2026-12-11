# JobPortalVN — Nền tảng Tuyển dụng (MERN Stack)

Ứng dụng web tuyển dụng xây dựng theo kiến trúc **MERN Stack** (MongoDB, Express.js, ReactJS, Node.js), hỗ trợ xác thực JWT (`7d`), kiểm tra trạng thái khóa tài khoản (`isActive`), phân quyền vai trò (`candidate`, `recruiter`, `admin`), tìm kiếm/quản lý tin tuyển dụng, nộp CV PDF (tối đa `5MB`), giao/nộp/chấm bài test năng lực và quản trị thống kê hệ thống.

---

## 1. Kiến trúc & Công nghệ sử dụng

- **Frontend:** ReactJS (Vite) chạy tại `http://localhost:5173`
- **Backend:** Node.js (`type: "module"`), Express.js, Mongoose chạy tại `http://localhost:5000`
- **Database:** MongoDB Atlas hoặc MongoDB Local (database: `job_portal`), kết nối qua `connectDB` bằng `process.env.MONGO_URI`
- **Dependencies khai báo trong `backend/package.json`:** `bcryptjs` (`^2.4.3`), `cors` (`^2.8.5`), `dotenv` (`^16.4.5`), `express` (`^4.19.2`), `jsonwebtoken` (`^9.0.2`), `mongoose` (`^8.4.0`), `multer` (`^1.4.5-lts.1`), devDependency `nodemon` (`^3.1.0`)
- **Bản thực tế đã khóa trong `backend/package-lock.json`:** `bcryptjs` (`3.0.3`), `cors` (`2.8.6`), `dotenv` (`18.0.10`), `express` (`5.3.0`), `jsonwebtoken` (`9.0.3`), `mongoose` (`9.13.1`), `multer` (`2.5.0`), devDependency `nodemon` (`3.1.14`)

---

## 2. Cấu trúc thư mục dự án

```text
job-portal-mern-main/
├── backend/
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── InterviewTask.js
│   │   ├── Job.js
│   │   └── User.js
│   ├── node_modules/
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   └── taskRoutes.js
│   ├── uploads/
│   │   └── .gitkeep
│   ├── .env
│   ├── .env.example
│   ├── package-lock.json
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 3. Yêu cầu môi trường

- **Node.js** (khuyến nghị bản LTS / v20+ hoặc v24+)
- **npm**
- **MongoDB Local** (nếu chạy local tại `127.0.0.1:27017`) hoặc tài khoản & Cluster trên **MongoDB Atlas** (đã cấu hình Network Access cho phép kết nối từ máy của bạn)

---

## 4. Cấu hình biến môi trường

### Backend (`backend/.env`)

Tạo file `backend/.env` (tham khảo `backend/.env.example`) — bắt buộc có đủ `PORT`, `MONGO_URI` và `JWT_SECRET` (chỉ giữ một dòng `MONGO_URI` hoạt động, comment dòng còn lại nếu cần chuyển đổi nhanh):

**Tùy chọn A — Dùng MongoDB Atlas:**

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/job_portal?retryWrites=true&w=majority
# MONGO_URI=mongodb://127.0.0.1:27017/job_portal
JWT_SECRET=your_super_secret_jwt_key
```

**Tùy chọn B — Dùng MongoDB Local:**

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_portal
# MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/job_portal?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
```

> Lưu ý bảo mật: Không commit file `backend/.env` chứa thông tin kết nối thật lên GitHub. Đảm bảo `.env` đã có trong `.gitignore`.

### Frontend (`frontend/.env`)

Tạo file `frontend/.env` dựa trên `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 5. Hướng dẫn cài đặt và chạy dự án

Mở **2 terminal** riêng biệt: một cho **Backend** và một cho **Frontend**.

### Bước 1: Chuẩn bị database & chạy Backend (`localhost:5000`)

> Lưu ý: Lệnh `npm run seed` sẽ xóa dữ liệu cũ trong các collection `users`, `jobs`, `applications`, `interviewtasks` rồi nạp lại dữ liệu mẫu.

#### Cách 1: Dùng chung MongoDB Atlas của nhóm

1. Nhờ chủ Cluster vào **MongoDB Atlas -> Security -> Network Access -> + ADD IP ADDRESS**.
2. Chọn **ALLOW ACCESS FROM ANYWHERE** (`0.0.0.0/0`) rồi bấm **Confirm**.
3. Chờ khoảng 1 phút để trạng thái chuyển sang **Active**, sau đó chạy trong thư mục `backend`:

```bash
cd backend
npm install
npm run seed
npm run dev
```

*(Nếu mạng trường/công ty chặn cổng kết nối database như cổng `27017`, hãy thử phát 4G từ điện thoại để kiểm tra.)*

#### Cách 2: Dùng MongoDB Local ngay trên máy

1. Mở `backend/.env`, dùng `MONGO_URI=mongodb://127.0.0.1:27017/job_portal` (comment dòng Atlas cũ nếu muốn giữ lại).
2. Kiểm tra dịch vụ MongoDB trên Windows bằng PowerShell:

```powershell
Get-Service -Name *Mongo*
```

Nếu `Status` là `Stopped`, mở **PowerShell quyền Administrator** và chạy:

```powershell
Start-Service MongoDB
```

3. Chạy khởi tạo dữ liệu và khởi động server trong thư mục `backend`:

```bash
cd backend
npm install
npm run seed
npm run dev
```

*(Có thể chạy bằng `npm start` thay cho `npm run dev`.)*

Kiểm tra nhanh backend hoạt động:

- Trang gốc API: `http://localhost:5000/`
- Kiểm tra sức khỏe & trạng thái DB: `http://localhost:5000/api/health`
- Log kết nối MongoDB trong terminal: `MongoDB Connected: <host> (<name>)`

### Tài khoản demo sau khi chạy `npm run seed`

Mật khẩu chung cho các tài khoản mẫu: `password123`

- **Admin:** `admin@jobportal.vn` (`role: "admin"`)
- **Recruiter 1:** `recruiter@techviet.vn` (`role: "recruiter"`)
- **Recruiter 2:** `hr@cloudnova.vn` (`role: "recruiter"`)
- **Candidate 1:** `candidate@gmail.com` (`role: "candidate"`)
- **Candidate 2:** `hoanganh.dev@gmail.com` (`role: "candidate"`)
- **Candidate bị khóa:** `tung.locked@gmail.com` (`role: "candidate"`, `isActive: false`)

### Bước 2: Chạy Frontend (`localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại:

- `http://localhost:5173`

---

## 6. Mô hình dữ liệu, Phân quyền, Upload CV & API Endpoints

### Các Model chính (`models/`)
- **`User`:** `fullName`, `email` (unique), `password` (tối thiểu 6 ký tự), `role` (`admin`, `recruiter`, `candidate` — mặc định `candidate`), `isActive` (mặc định `true`), `companyName`, `phone`, `avatar`.
- **`Job`:** `title`, `description`, `requirements`, `category`, `location`, `salaryRange`, `jobType` (`Full-time`, `Part-time`, `Internship`, `Remote`), `deadline`, `status` (`open`, `closed` — mặc định `open`), `recruiterId` (ref `User`).
- **`Application`:** `jobId` (ref `Job`), `candidateId` (ref `User`), `cvUrl` (bắt buộc), `coverLetter`, `status` (`pending`, `interview`, `accepted`, `rejected` — mặc định `pending`), `score` (`0–100`), `feedback`; có unique index `{ jobId: 1, candidateId: 1 }` chống nộp trùng.
- **`InterviewTask`:** `jobId` (ref `Job`), `title`, `instructions`, `dueDate`, và mảng `submissions` gồm `candidateId` (ref `User`), `submissionUrl` (bắt buộc), `note`, `grade` (`0–100`), `submittedAt`.

### Phân quyền & Upload CV
- **Xác thực & Phân quyền:** JWT có hạn `7d` (`{ id, role }`). `verifyToken` kiểm tra `Authorization: Bearer <token>`, giải mã qua `JWT_SECRET`, loại bỏ `password` và chặn nếu tài khoản không tồn tại hoặc `isActive === false`. `authorizeRoles(...allowedRoles)` kiểm tra `req.user.role` thuộc `candidate`, `recruiter`, `admin`; các thao tác chỉnh sửa/xóa/đánh giá/chấm điểm còn kiểm tra quyền sở hữu (`recruiterId`) hoặc `role === 'admin'`.
- **Upload CV (`uploadMiddleware.js`):** Chỉ nhận file định dạng `.pdf` (`application/pdf` hoặc đuôi `.pdf`), dung lượng tối đa `5MB`. File lưu vào thư mục `uploads/` theo mẫu `<timestamp>-<ten-khong-dau-toi-da-60-ky-tu>.pdf` và truy cập qua `/uploads/<ten-file>`.

### Hệ thống & Sức khỏe
- `GET /` — Kiểm tra trạng thái API
- `GET /api/health` — Kiểm tra trạng thái dịch vụ và kết nối MongoDB (`dbStatus`)
- `/uploads` — Truy cập tệp CV đã tải lên tĩnh

### Xác thực (`/api/auth`)
- `POST /api/auth/register` — Đăng ký tài khoản (`candidate` mặc định hoặc `recruiter` bắt buộc có `companyName`; chặn tự đăng ký `admin`)
- `POST /api/auth/login` — Đăng nhập và nhận token JWT (`expiresIn: '7d'`)
- `GET /api/auth/me` — Lấy thông tin người dùng hiện tại *(yêu cầu token)*

### Việc làm (`/api/jobs`)
- `GET /api/jobs` — Lấy danh sách tin tuyển dụng (hỗ trợ lọc `keyword`, `location`, `category`, `jobType`, `status`, kèm `applicationCount`)
- `GET /api/jobs/my-jobs` — Lấy danh sách tin do nhà tuyển dụng đăng *(token, `recruiter`)*
- `GET /api/jobs/:id` — Xem chi tiết một tin tuyển dụng
- `POST /api/jobs` — Tạo tin tuyển dụng mới *(token, `recruiter`)*
- `PUT /api/jobs/:id` — Cập nhật tin tuyển dụng *(token, `recruiter` chủ sở hữu hoặc `admin`)*
- `DELETE /api/jobs/:id` — Xóa tin tuyển dụng và các `Application` / `InterviewTask` liên quan *(token, `recruiter` chủ sở hữu hoặc `admin`)*

### Ứng tuyển (`/api/applications`)
- `GET /api/applications/my-applications` — Xem danh sách đơn ứng tuyển của ứng viên *(token, `candidate`)*
- `GET /api/applications/job/:jobId` — Xem danh sách hồ sơ ứng tuyển theo công việc *(token, `recruiter` chủ sở hữu hoặc `admin`)*
- `POST /api/applications/:jobId` — Nộp đơn ứng tuyển kèm file CV PDF (`multipart/form-data`, field `cv`, tối đa `5MB`, chống nộp trùng) *(token, `candidate`)*
- `PUT /api/applications/:id/evaluate` — Cập nhật `status` (`pending`, `interview`, `accepted`, `rejected`), `score` (`0-100` hoặc rỗng/`null`) và `feedback` *(token, `recruiter` chủ sở hữu hoặc `admin`)*

### Bài test năng lực (`/api/tasks`)
- `GET /api/tasks/my-tasks` — Xem bài test của các công việc ứng viên đã ứng tuyển *(token, `candidate`)*
- `GET /api/tasks/recruiter` — Xem danh sách bài test thuộc tin do nhà tuyển dụng tạo *(token, `recruiter`)*
- `GET /api/tasks/job/:jobId` — Xem bài test theo công việc *(token)*
- `POST /api/tasks/job/:jobId` — Tạo bài test cho công việc *(token, `recruiter` chủ sở hữu hoặc `admin`)*
- `POST /api/tasks/:taskId/submit` — Nộp/cập nhật bài làm (`submissionUrl`, `note`) nếu đã ứng tuyển công việc *(token, `candidate`)*
- `PUT /api/tasks/:taskId/grade/:submissionId` — Chấm điểm bài nộp (`0-100`) *(token, `recruiter` chủ sở hữu hoặc `admin`)*

### Quản trị (`/api/admin`)
- `GET /api/admin/users` — Lấy danh sách người dùng *(token, `admin`)*
- `PATCH /api/admin/users/:id/toggle-status` — Khóa / mở khóa tài khoản (`isActive`, không cho tự khóa tài khoản đang đăng nhập) *(token, `admin`)*
- `GET /api/admin/stats` — Xem thống kê tổng quan người dùng, việc làm, hồ sơ ứng tuyển và bài nộp *(token, `admin`)*

---

## 7. Xử lý lỗi thường gặp

Các lỗi được chuẩn hóa qua `notFoundHandler` và `errorHandler` theo định dạng `{ success: false, message }`:

- **File CV quá dung lượng hoặc sai định dạng (`HTTP 400`):** Chỉ chấp nhận file `.pdf` (dung lượng tối đa `5MB`, vượt mức sẽ báo `LIMIT_FILE_SIZE`).
- **Sai định dạng ID (`CastError` — HTTP `400`):** Giá trị `:id` hoặc `:jobId` trên URL không đúng định dạng ObjectId hợp lệ.
- **Lỗi dữ liệu / validation (`ValidationError` — HTTP `400`):** Dữ liệu gửi lên không thỏa mãn ràng buộc schema.
- **Trùng dữ liệu (`HTTP 409`):** Email đăng ký đã tồn tại, ứng viên nộp trùng hồ sơ cho cùng một `jobId` (unique index `{ jobId: 1, candidateId: 1 }`), hoặc lỗi unique index MongoDB (`code: 11000`).
- **Lỗi `401` / `403` khi gọi API:** Kiểm tra header `Authorization: Bearer <token>`, `JWT_SECRET` trong `backend/.env`, trạng thái `isActive` của tài khoản, `role` (`candidate`, `recruiter`, `admin`) và quyền sở hữu tài nguyên.
- **Lỗi `404` khi gọi API ở frontend:** Kiểm tra `VITE_API_URL` trong `frontend/.env`, đường dẫn gọi API và các file router trong `backend/routes/` đã được gắn đủ bằng `app.use(...)` trong `backend/server.js`.
- **Lỗi validation khi chạy `npm run seed` hoặc gọi API (`role` / `jobType` / `status`):** Đảm bảo `User.js` dùng `role: ['admin', 'recruiter', 'candidate']` và `Job.js` dùng đúng các trường/giá trị enum (`Full-time`, `Part-time`, `Internship`, `Remote` và `open`, `closed`) khớp với `seed.js` và controller.
- **Lỗi kết nối MongoDB Atlas / MongoDB Local & thoát tiến trình (`process.exit(1)`):** `connectDB` sẽ ghi `MongoDB Connection Error` và dừng tiến trình nếu thiếu/sai `MONGO_URI`, dịch vụ MongoDB Local chưa bật (`Start-Service MongoDB`), sai tên database `job_portal`, chưa mở Network Access IP (`0.0.0.0/0`) trên MongoDB Atlas hoặc mạng chặn cổng kết nối database (thử phát 4G để kiểm tra).
- **`nodemon` báo `app crashed`:** Kiểm tra đường dẫn `import` trong `backend/server.js`, controllers, middlewares và models có đúng tên file và cú pháp ES module hay không.
