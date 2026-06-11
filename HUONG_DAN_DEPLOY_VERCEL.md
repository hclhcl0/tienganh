# Hướng Dẫn Deploy Ứng Dụng "New Round Up 2" Lên Vercel

Ứng dụng **New Round Up 2** được xây dựng bằng **Next.js**, một framework do chính **Vercel** phát triển. Do đó, việc deploy ứng dụng này lên Vercel là cực kỳ tối ưu, hoàn toàn miễn phí và tự động hóa.

Vì ứng dụng tự chạy client-side (đọc dữ liệu từ các file JSON tĩnh và phát âm qua API trình duyệt), bạn **không cần cấu hình cơ sở dữ liệu** hay bất kỳ **Environment Variables (biến môi trường)** nào trên Vercel.

Dưới đây là 2 phương thức deploy phổ biến nhất:

---

## Cách 1: Deploy thông qua GitHub (Khuyên Dùng - Tự động cập nhật)

Khi kết nối với GitHub, mỗi lần bạn đẩy (push) code mới lên, Vercel sẽ tự động cập nhật và build lại trang web.

### Bước 1: Khởi tạo Git và đẩy code lên GitHub
1. Tạo một tài khoản trên [GitHub](https://github.com/) nếu chưa có.
2. Tạo một Repository mới (có thể để chế độ **Private** để bảo mật dữ liệu).
3. Mở Command Prompt hoặc PowerShell tại thư mục gốc `c:\Users\Admin\NewRoundup2` và chạy các lệnh sau để đẩy code lên:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin <LINK_REPOSITORY_GITHUB_CUA_BAN>
   git push -u origin main
   ```

### Bước 2: Liên kết và Deploy trên Vercel
1. Truy cập trang chủ [Vercel](https://vercel.com/) và đăng nhập bằng tài khoản GitHub của bạn.
2. Tại màn hình Dashboard của Vercel, chọn **Add New...** -> **Project**.
3. Tại danh sách Repository, bấm **Import** vào repository GitHub bạn vừa đẩy lên.
4. **Cấu hình quan trọng (Configure Project):**
   - **Root Directory:** Vì ứng dụng Next.js nằm trong thư mục con `webapp`, bạn **BẮT BUỘC** phải nhấn nút **Edit** bên cạnh mục `Root Directory` và chọn thư mục **`webapp`** (hoặc gõ `webapp` vào ô cấu hình).
   - **Framework Preset:** Vercel sẽ tự nhận diện là **Next.js**.
   - **Build and Output Settings:** Giữ nguyên mặc định.
5. Nhấn nút **Deploy** ở cuối trang.
6. Chờ khoảng 1-2 phút để Vercel build xong. Bạn sẽ nhận được một đường link truy cập trực tuyến miễn phí dạng: `tên-dự-án.vercel.app`.

---

## Cách 2: Deploy trực tiếp bằng Vercel CLI (Không cần Git/GitHub)

Nếu bạn không muốn sử dụng Git hay đưa code lên GitHub, bạn có thể đẩy thẳng code từ máy tính lên Vercel bằng dòng lệnh.

### Bước 1: Cài đặt Vercel CLI
Mở Command Prompt/PowerShell trên máy tính và chạy lệnh cài đặt:
```bash
npm install -g vercel
```
*(Nếu không muốn cài đặt toàn cục, bạn có thể thay lệnh `vercel` ở các bước dưới bằng `npx vercel`)*

### Bước 2: Thực hiện Deploy
1. Di chuyển cửa sổ lệnh vào thư mục **`webapp`**:
   ```bash
   cd c:\Users\Admin\NewRoundup2\webapp
   ```
2. Chạy lệnh deploy:
   ```bash
   vercel
   ```
3. CLI sẽ yêu cầu bạn thực hiện một số tùy chọn (chỉ cần nhấn **Enter** để chọn mặc định):
   - **Log in to Vercel:** Chọn phương thức đăng nhập (Email, GitHub...).
   - **Set up and deploy?** Chọn `Y` (Yes).
   - **Which scope?** Chọn tài khoản của bạn.
   - **Link to existing project?** Chọn `N` (No - tạo dự án mới).
   - **What’s your project’s name?** Gõ tên dự án tùy ý (ví dụ: `new-roundup2`).
   - **In which directory is your code located?** Nhấn Enter vì bạn đang đứng ở thư mục `./`.
   - **Want to modify build settings?** Chọn `N` (No).
4. CLI sẽ tiến hành upload file và sinh cho bạn một link preview tạm thời.
5. Để deploy chính thức (Production Build), hãy chạy lệnh:
   ```bash
   vercel --prod
   ```

Trang web của bạn sẽ được kích hoạt trực tuyến và sẵn sàng sử dụng trên bất kỳ thiết bị nào (iPad, điện thoại ngoài đường, máy tính khác) mà không cần chung Wi-Fi hay bật máy chủ ở nhà! 🎉
