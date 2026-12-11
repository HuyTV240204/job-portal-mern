# Hướng dẫn Backend & Đồng bộ GitHub — Job Portal MERN

Tài liệu này tổng hợp cách hoạt động của cấu trúc backend (`server.js`, `config/db.js`, `.env`) và quy trình xử lý lỗi kết nối MongoDB Atlas cũng như đưa file lên GitHub để làm việc nhóm.

---

## 1. Cấu trúc thư mục Backend hiện tại

```text
job-portal-mern/
└── backend/
    ├── config/
    │   └── db.js          # Thiết lập và kiểm tra kết nối tới MongoDB bằng Mongoose
    ├── .env               # Biến môi trường cục bộ (PORT, MONGO_URI, JWT_SECRET)
    ├── package.json       # Khai báo thư viện và script chạy dự án (npm run dev)
    └── server.js          # Khởi tạo ứng dụng Express, kết nối DB và lắng nghe cổng
```

---

## 2. Cách hoạt động của các file chính

### `backend/.env` — Lưu cấu hình môi trường
File `.env` chứa các thông số nhạy cảm hoặc thay đổi theo từng máy/môi trường chạy:
- `PORT`: Cổng chạy của máy chủ backend (mặc định `5000`).
- `MONGO_URI`: Chuỗi kết nối tới cơ sở dữ liệu MongoDB Atlas (bao gồm tài khoản, mật khẩu, cụm máy chủ, tên database như `job_portal` và các tham số kết nối).
- `JWT_SECRET`: Chuỗi khóa bí mật dùng cho xác thực/token của ứng dụng.

> **Lưu ý bảo mật:** File `.env` chỉ nên giữ cục bộ trên máy từng thành viên, tránh đẩy thông tin bí mật lên repository chung nếu không cần thiết.

### `backend/config/db.js` — Kết nối MongoDB
- Nhập `mongoose` để làm việc với MongoDB.
- Định nghĩa hàm bất đồng bộ `connectDB()` gọi `mongoose.connect(process.env.MONGO_URI)`.
- Khi kết nối thành công, ghi log thông tin kết nối; nếu xảy ra lỗi (như sai chuỗi kết nối, lỗi mạng/DNS hoặc bị chặn IP), ghi log lỗi và thoát tiến trình (`process.exit(1)`) để tránh server chạy trong trạng thái thiếu database.
- Xuất hàm `connectDB` (`export default connectDB`) để `server.js` gọi khi khởi động.

### `backend/server.js` — Khởi chạy Express Server
- Đọc biến môi trường từ `.env` và khởi tạo ứng dụng Express.
- Gọi `connectDB()` để thiết lập kết nối cơ sở dữ liệu trước khi phục vụ request.
- Đăng ký các route/endpoint (bao gồm endpoint kiểm tra trạng thái hoạt động / health check) và lắng nghe trên cổng `process.env.PORT || 5000`.
- Khi chạy bằng `npm run dev` (sử dụng `nodemon`), server sẽ tự khởi động lại mỗi khi bạn lưu thay đổi ở các file mã nguồn.

---

## 3. Xử lý lỗi `querySrv ECONNREFUSED` khi kết nối MongoDB Atlas

### Nguyên nhân thường gặp
Khi dùng chuỗi `mongodb+srv://...`, trình phân giải DNS trong môi trường Node.js có thể từ chối hoặc lỗi khi truy vấn bản ghi `SRV` (`_mongodb._tcp.<cluster>.mongodb.net`), dù lệnh kiểm tra DNS trên Windows PowerShell vẫn trả về các bản ghi shard.

### Các bước kiểm tra và khắc phục

1. **Kiểm tra độ phân giải DNS SRV trên Windows PowerShell:**
   ```powershell
   Clear-DnsClientCache; Resolve-DnsName -Type SRV _mongodb._tcp.<ten-cluster>.mongodb.net
   ```
   Lệnh này trả về danh sách các host shard (dạng `...-shard-00-00...mongodb.net`, `...-shard-00-01...`, `...-shard-00-02...`) trên cổng `27017`.

2. **Chuyển `MONGO_URI` sang dạng chuẩn `mongodb://` nếu Node.js vẫn báo lỗi SRV:**
   - Vào **MongoDB Atlas** -> chọn đúng **Project** và **Cluster** -> bấm **Connect** -> **Drivers** -> bật **Legacy URI String** (hoặc đối chiếu các host shard và tên `replicaSet`).
   - Cập nhật `MONGO_URI` trong `backend/.env` theo định dạng chuẩn liệt kê các host shard cổng `27017`, điền đúng tên database (ví dụ `job_portal`), tham số `replicaSet=<ten_replica_set>`, `authSource=admin`, và bật `ssl=true` / `tls=true`.

3. **Kiểm tra quyền truy cập mạng (IP Access List) trên MongoDB Atlas:**
   - Vào **Network Access** trên MongoDB Atlas và đảm bảo địa chỉ IP hiện tại của bạn đã được thêm vào danh sách cho phép.

4. **Chạy lại server và kiểm tra log:**
   ```powershell
   npm run dev
   ```
   Xác nhận Terminal báo kết nối MongoDB thành công và `Server running on http://localhost:5000` mà không bị `app crashed`.

---

## 4. Quy trình đưa `config/db.js` và `server.js` lên GitHub để đồng bộ

### Cách 1: Tạo/cập nhật trực tiếp trên giao diện web GitHub
1. Mở đúng nhánh (ví dụ `main`) và thư mục `backend` trên repository GitHub.
2. Tạo file `config/db.js` bên trong thư mục `config` (nếu tạo ở `backend`, đặt tên đường dẫn là `config/db.js`), dán nội dung `db.js` và bấm **Commit changes**.
3. Quay lại thư mục `backend`, tạo file `server.js`, dán nội dung `server.js` và bấm **Commit changes**.
4. Kiểm tra lại cây thư mục trên GitHub thấy đủ `backend/config/db.js` và `backend/server.js`.

### Cách 2: Đẩy bằng Git trong Terminal
Chỉ chọn đúng 2 file `config/db.js` và `server.js` để commit và push (điều chỉnh đường dẫn tương đối cho khớp vị trí thư mục `.git`):

```powershell
git add backend/config/db.js backend/server.js
git status
git commit -m "Add db.js and server.js"
git push
```

### Phía cộng tác viên kéo code về kiểm tra
Mở Terminal tại thư mục dự án trên máy của cộng tác viên và chạy:

```powershell
git pull
```

Sau đó kiểm tra file `.env` cục bộ trên máy của họ và chạy `npm run dev` trong thư mục `backend` để xác nhận server khởi động ổn định.
