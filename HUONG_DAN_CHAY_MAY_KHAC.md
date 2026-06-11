# HƯỚNG DẪN TRUY CẬP ỨNG DỤNG TỪ THIẾT BỊ KHÁC TRONG NHÀ 📱

Nếu bạn muốn **chạy ứng dụng trên máy tính này** (máy chủ) nhưng **cho bé sử dụng trên iPad, điện thoại, hoặc laptop khác** trong cùng mạng Wi-Fi gia đình, bạn hãy thực hiện theo hướng dẫn cực kỳ đơn giản dưới đây:

---

## 🏃‍♂️ Bước 1: Khởi động máy chủ trên máy tính này

1. Tại thư mục gốc dự án, nhấp đúp chạy tệp:
   👉 **`start_app.bat`** (hoặc `start_dev.bat` nếu muốn chạy chế độ thử nghiệm).
   
2. Ứng dụng sẽ khởi động và tự động dò tìm địa chỉ IP mạng nội bộ của máy tính.

3. Khi màn hình đen hiện thông báo **"UNG DUNG DA SAN SANG DE TRUY CAP!"**, bạn sẽ nhìn thấy thông tin tương tự như sau:
   ```text
   ========================================================
     UNG DUNG DA SAN SANG DE TRUY CAP!

     🌐 Truy cap tu may nay:
        http://localhost:3001/

     📱 Truy cap tu thiet bi khac (iPad, dien thoai, laptop):
        http://192.168.1.15:3001/  <-- (Ví dụ về IP máy tính của bạn)

        (Luu y: Thiet bi cua be phai dung chung Wi-Fi voi may tinh nay)
   ========================================================
   ```

---

## 📱 Bước 2: Truy cập từ iPad / Thiết bị khác của bé

1. Đảm bảo rằng iPad hoặc thiết bị của bé **đang kết nối chung một mạng Wi-Fi** với máy tính này.
2. Mở trình duyệt web trên iPad (Safari, Chrome...) và gõ chính xác địa chỉ IP mạng được in trên màn hình máy tính.
   *(Ví dụ: `http://192.168.1.15:3001/`)*
3. Giao diện học tiếng Anh đáng yêu sẽ ngay lập tức hiện lên trên iPad của bé!

---

## 💡 Lưu ý về tính năng "Hồ sơ của bé" & "Lịch sử học tập"

- Dữ liệu về tài khoản các bé, tiến trình học và nhật ký điểm thi được lưu trữ trực tiếp trong **`localStorage` (bộ nhớ trình duyệt)** của thiết bị truy cập.
- **Do đó:** Khi bé học và làm bài thi trên **iPad**, toàn bộ lịch sử điểm số và tiến trình mở khóa bài học sẽ được lưu trữ an toàn và riêng biệt **ngay trên chiếc iPad đó**. Ba mẹ chỉ cần mở iPad của bé lên, click vào **⚙️ Góc Phụ Huynh** (vượt qua câu đố toán học) là có thể xem được nhật ký học tập chi tiết của con!
