# Hướng dẫn Kỹ năng (Skill Handbook): Trích xuất & Triển khai Web App học Tiếng Anh cho mọi giáo trình

Tài liệu này đóng vai trò như một **Skill (Kỹ năng)** có thể tái sử dụng để giúp bạn hoặc các trợ lý AI khác nhanh chóng nhân bản, trích xuất dữ liệu và dựng giao diện Web App học tiếng anh tương tác cho các giáo trình khác (ví dụ: *Round Up 3, Family and Friends, Let's Go, v.v.*) một cách tự động, tiết kiệm thời gian và số lượng câu lệnh.

---

## 🏗️ Kiến trúc Hệ thống (System Architecture)

Hệ thống hoạt động theo mô hình **Tách biệt Dữ liệu & Giao diện (Separation of Concerns)**:
1. **Dữ liệu Động (Dynamic JSON)**: Tất cả nội dung học (từ vựng, bài nghe, câu hỏi trắc nghiệm, game sắp xếp từ, Q&A) được bóc tách từ file PDF giáo trình bằng Gemini API và lưu vào thư mục `/public/data/units/unit_X.json`.
2. **Metadata chỉ mục**: File `/public/data/units/metadata.json` chứa danh sách các Unit đã được trích xuất thành công kèm theo Tiêu đề, Màu sắc và Emoji do AI tự đề xuất để vẽ Sidebar.
3. **Giao diện Chung (Next.js)**: Frontend đọc danh sách Unit từ `metadata.json`, hiển thị sidebar và tải động file `unit_X.json` khi người dùng click chọn bài.

---

## 1. Schema Dữ liệu Chuẩn (JSON Schema)

Khi bóc tách bất kỳ giáo trình nào, hãy yêu cầu Gemini trả về đúng cấu trúc JSON sau để tương thích với các component của Frontend:

```json
{
  "unit_id": 2,
  "unit_title": "Plurals - This / These - That / Those",
  "emoji": "🍎📚",
  "color": "from-emerald-400 to-teal-600",
  "vocabulary": [
    {
      "word": "camera",
      "meaning": "máy ảnh",
      "phonetic": "/ˈkæmərə/",
      "pronunciation_guide": "kám-rờ"
    }
  ],
  "grammar": {
    "structure": "1. Danh từ số nhiều...\n2. Đại từ chỉ định...",
    "examples": [
      "This is my new book.",
      "These are my pens."
    ]
  },
  "listening_passages": [
    {
      "id": 1,
      "title": "Leo's New Toys",
      "emoji": "🧸🚗",
      "color": "from-sky-400 to-blue-600",
      "sentences": [
        "Hello, Mum! Look at my new toys!",
        "This is my red car."
      ],
      "questions": [
        {
          "id": 1,
          "type": "mc",
          "question": "What is Leo's red car?",
          "correct": "new",
          "options": ["slow", "old", "new", "big"]
        },
        {
          "id": 2,
          "type": "tf",
          "question": "Leo has a yellow ball.",
          "correct": "false"
        }
      ]
    }
  ],
  "scramble_sentences": [
    {
      "id": 1,
      "words": ["This", "is", "a", "new", "car", "."],
      "hint": "Đây là một chiếc xe hơi mới."
    }
  ],
  "qa_questions": [
    {
      "id": 1,
      "situation": "Bạn muốn chỉ một con mèo ở gần bạn.",
      "question": "What is this?",
      "answers": ["It's a cats.", "It's a cat.", "These are cats.", "They are a cat."],
      "correct": "It's a cat.",
      "explanation": "\"This is\" dùng cho số ít ở gần."
    }
  ]
}
```

---

## 2. Script Bóc tách Đa dự án & Xoay tua API Key (`extract_units.js`)

Đây là khung mã nguồn lõi của script trích xuất. Script này có khả năng tự động đổi key khi bị giới hạn hạn mức (Rate limit) và tải lại file PDF lên tài khoản GCP tương ứng của Key mới để tránh lỗi bảo mật 403.

### Các thành phần chính của Script:
1. **Bộ xoay tua API Key (`ApiKeyRotator`)**: Đọc khóa từ file `gemini_keys.txt` hoặc `.env` và quản lý chỉ mục key hiện tại.
2. **Bộ nhớ đệm tải file (`uploadedFilesCache`)**: Cache lại URI của các file PDF đã tải lên của từng API key để tránh việc tải lên/tải xuống lặp lại nhiều lần.
3. **Mã xử lý cuộc gọi API an toàn (`executeApiCall`)**:
   - Thử lại tối đa 5 lần.
   - Nhận diện lỗi `RESOURCE_EXHAUSTED` (hết quota) hoặc `API_KEY_INVALID` để kích hoạt xoay tua API Key.
4. **Cập nhật Metadata tự động**: Đọc và ghi đè `/public/data/units/metadata.json` mỗi khi một bài học được xuất bản thành công.

*Bạn có thể sao chép trực tiếp file [extract_units.js](file:///c:/Users/Admin/NewRoundup2/extract_units.js) trong thư mục dự án này để làm nền tảng cho dự án tiếp theo.*

---

## 3. Bản thiết kế Giao diện Frontend (React / Next.js Tailwind CSS)

Để xây dựng giao diện tương tác hỗ trợ học liệu động từ JSON:

### Component Trang chủ (`page.tsx`)
- Dùng `useState` quản lý danh sách Unit mở khóa (`metadataList`), danh sách ID bài học khả dụng (`availableUnitIds`) và dữ liệu bài học đang chọn (`currentUnit`).
- `useEffect` thứ nhất: Fetch file `/data/units/metadata.json` để dựng Sidebar.
- `useEffect` thứ hai: Fetch file `/data/units/unit_${selectedUnitId}.json` mỗi khi người dùng chọn bài học mới.

### Component Sidebar (`Sidebar.tsx`)
- Nhận danh sách Unit và trạng thái khóa từ props:
  ```typescript
  const isLocked = !availableUnitIds.includes(unit.unit_id);
  ```

### Tab Luyện Nghe (`ListeningTab.tsx`)
- Nhận mảng bài nghe động từ prop `unit.listening_passages`.
- Dùng trình đọc Text-to-Speech (`window.speechSynthesis`) với tùy chọn giảm tốc độ phát âm (`rate = 0.82`) cho trẻ em nghe rõ.
- Hỗ trợ chế độ **Tự động dừng sau mỗi 3 câu** (`autoPause`) để bé trả lời câu hỏi ở khung bên phải trước khi nhấn nút "Nghe tiếp".

### Tab Luyện Câu (`DialogueTab.tsx`)
- Nhận mảng câu sắp xếp từ prop `unit.scramble_sentences` và câu hỏi phản xạ từ prop `unit.qa_questions`.
- Tách ngữ pháp động ở khung Cheat Sheet bên phải bằng câu lệnh:
  ```typescript
  const grammarRules = unit.grammar.structure.split(/(?=\d\.)/g).map(s => s.trim()).filter(Boolean);
  ```

---

## 🚀 Quy trình nhân bản cho giáo trình mới (Chỉ cần 3 bước)

1. **Chuẩn bị Web App**: Sao chép toàn bộ thư mục `/webapp` sang dự án mới. Xóa các file cũ trong `/webapp/public/data/units/` ngoại trừ `metadata.json` (chỉ giữ lại cấu trúc mảng rỗng `[]`).
2. **Cập nhật Tài liệu & Thiết lập API**:
   - Đặt file PDF sách học sinh và sách giáo viên mới vào thư mục gốc.
   - Điền danh sách API Keys vào file `gemini_keys.txt`.
   - Sửa lại đường dẫn file sách và tên Model mong muốn ở đầu script `extract_units.js`.
3. **Chạy trích xuất hàng loạt**:
   ```bash
   node extract_units.js --all
   ```

Toàn bộ giáo trình mới sẽ tự động hiển thị trên giao diện web app tương tác rực rỡ và sẵn sàng để bé trải nghiệm!
