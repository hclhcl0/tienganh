/**
 * extract_unit1.js
 * Bóc tách nội dung Unit 1 từ giáo trình "New Round Up 2"
 * Sử dụng Gemini File Upload API (gemini-2.5-flash) để gửi PDF trực tiếp.
 *
 * Cách chạy: node extract_unit1.js
 */

import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────
// CẤU HÌNH
// ─────────────────────────────────────────────────────────────
// Ưu tiên biến môi trường GEMINI_API_KEY, fallback sang file .env nếu cần
let apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  // Tự đọc .env thủ công (không cần cài dotenv)
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('GEMINI_API_KEY=')) {
        apiKey = trimmed.substring('GEMINI_API_KEY='.length).trim();
        break;
      }
    }
  }
}

if (!apiKey) {
  console.error('❌ Lỗi: Không tìm thấy GEMINI_API_KEY.');
  console.error('   Tạo file .env trong cùng thư mục với nội dung:');
  console.error('   GEMINI_API_KEY=your_key_here');
  process.exit(1);
}

const STUDENT_PDF = path.join(__dirname, "New Round Up 2 - Student's Book.pdf");
const TEACHER_PDF = path.join(__dirname, "New Round Up 2 - Teacher's Book.pdf");
const OUTPUT_FILE = path.join(__dirname, 'unit_1.json');
const MODEL = 'gemini-2.5-flash';

// ─────────────────────────────────────────────────────────────
// SCHEMA JSON cho Unit 1
// ─────────────────────────────────────────────────────────────
const UNIT1_SCHEMA = {
  type: 'object',
  properties: {
    unit_id: {
      type: 'integer',
      description: 'Số thứ tự của Unit (bằng 1 cho Unit 1)'
    },
    unit_title: {
      type: 'string',
      description: 'Tên/tiêu đề của Unit 1'
    },
    vocabulary: {
      type: 'array',
      description: 'Danh sách các từ vựng trong Unit 1',
      items: {
        type: 'object',
        properties: {
          word: {
            type: 'string',
            description: 'Từ tiếng Anh'
          },
          meaning: {
            type: 'string',
            description: 'Nghĩa tiếng Việt của từ'
          },
          phonetic: {
            type: 'string',
            description: 'Phiên âm IPA của từ, ví dụ: /dʒʌmp/'
          },
          pronunciation_guide: {
            type: 'string',
            description: 'Hướng dẫn phát âm đơn giản cho trẻ em bằng tiếng Việt, ví dụ: "đọc như chăm"'
          }
        },
        required: ['word', 'meaning', 'phonetic', 'pronunciation_guide']
      }
    },
    grammar: {
      type: 'object',
      description: 'Cấu trúc ngữ pháp chính được dạy trong Unit 1',
      properties: {
        structure: {
          type: 'string',
          description: 'Công thức/quy tắc ngữ pháp, ví dụ: "This is a/an + noun"'
        },
        examples: {
          type: 'array',
          description: 'Các câu ví dụ minh họa cấu trúc ngữ pháp',
          items: { type: 'string' }
        }
      },
      required: ['structure', 'examples']
    }
  },
  required: ['unit_id', 'unit_title', 'vocabulary', 'grammar']
};

// ─────────────────────────────────────────────────────────────
// HELPER: Upload PDF lên Gemini Files API
// ─────────────────────────────────────────────────────────────
async function uploadPdfToGemini(ai, pdfPath, displayName) {
  const label = path.basename(pdfPath);

  if (!fs.existsSync(pdfPath)) {
    console.warn(`⚠️  Không tìm thấy file: ${pdfPath} — bỏ qua.`);
    return null;
  }

  console.log(`📤 Đang upload "${label}" lên Gemini Files API...`);
  const fileSize = fs.statSync(pdfPath).size;
  console.log(`   Kích thước: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);

  const uploadedFile = await ai.files.upload({
    file: pdfPath,
    config: {
      mimeType: 'application/pdf',
      displayName: displayName || label,
    },
  });

  console.log(`✅ Upload thành công: ${uploadedFile.name} (URI: ${uploadedFile.uri})`);
  return uploadedFile;
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────
async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  Bóc tách Unit 1 - New Round Up 2 với Gemini 2.5 Flash');
  console.log('═══════════════════════════════════════════════════════════\n');

  const ai = new GoogleGenAI({ apiKey });

  // ── Bước 1: Upload cả 2 file PDF ──────────────────────────
  console.log('【Bước 1】Upload file PDF lên Gemini Files API\n');

  let studentFile = null;
  let teacherFile = null;

  try {
    studentFile = await uploadPdfToGemini(ai, STUDENT_PDF, "New Round Up 2 - Student's Book");
  } catch (err) {
    console.error('❌ Lỗi khi upload Student Book:', err.message);
  }

  try {
    teacherFile = await uploadPdfToGemini(ai, TEACHER_PDF, "New Round Up 2 - Teacher's Book");
  } catch (err) {
    console.error('❌ Lỗi khi upload Teacher Book:', err.message);
  }

  if (!studentFile && !teacherFile) {
    console.error('❌ Không thể upload bất kỳ PDF nào. Hãy kiểm tra lại đường dẫn file.');
    process.exit(1);
  }

  // ── Bước 2: Xây dựng contents để gửi cho Gemini ───────────
  console.log('\n【Bước 2】Gửi nội dung PDF cho Gemini để phân tích Unit 1\n');

  const contentParts = [];

  // Thêm phần mô tả ngữ cảnh
  contentParts.push({
    text: `Bạn là trợ lý bóc tách nội dung giáo trình tiếng Anh cho trẻ em một cách chính xác.
Tôi sẽ cung cấp file PDF giáo trình "New Round Up 2" (bao gồm Student's Book và/hoặc Teacher's Book).

Nhiệm vụ của bạn: Phân tích và bóc tách toàn bộ nội dung của **Unit 1** từ giáo trình này.

Yêu cầu cụ thể:
1. **unit_id**: Số nguyên = 1
2. **unit_title**: Tên bài học của Unit 1 (thường xuất hiện ở đầu unit, ví dụ: "Hello!", "My family", v.v.)
3. **vocabulary**: Tất cả các từ vựng được dạy trong Unit 1. Với mỗi từ cần có:
   - word: Từ tiếng Anh
   - meaning: Nghĩa tiếng Việt phù hợp với ngữ cảnh
   - phonetic: Phiên âm IPA chính xác (ví dụ: /hɛloʊ/)
   - pronunciation_guide: Hướng dẫn phát âm đơn giản cho trẻ em bằng tiếng Việt (ví dụ: "đọc như hê-lâu")
4. **grammar**: Cấu trúc ngữ pháp được dạy trong Unit 1:
   - structure: Công thức ngữ pháp (ví dụ: "This is a/an + danh từ")
   - examples: Danh sách các câu ví dụ minh họa từ sách

Hãy trả về ĐÚNG JSON schema được yêu cầu. Không thêm text ngoài JSON.`
  });

  // Đính kèm Student Book nếu có
  if (studentFile) {
    contentParts.push({
      fileData: {
        mimeType: 'application/pdf',
        fileUri: studentFile.uri
      }
    });
  }

  // Đính kèm Teacher Book nếu có
  if (teacherFile) {
    contentParts.push({
      text: "\n\nFile thứ hai là Teacher's Book (dùng để đối chiếu và bổ sung nghĩa, giải thích ngữ pháp):"
    });
    contentParts.push({
      fileData: {
        mimeType: 'application/pdf',
        fileUri: teacherFile.uri
      }
    });
  }

  // ── Bước 3: Gọi Gemini generateContent ────────────────────
  console.log(`📡 Đang gọi ${MODEL}... (có thể mất 30-60 giây cho file lớn)\n`);

  let extractedData;
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: contentParts }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: UNIT1_SCHEMA,
        thinkingConfig: {
          thinkingBudget: 8000  // Cho phép AI "suy nghĩ" nhiều hơn để chính xác hơn
        }
      }
    });

    console.log('📥 Nhận phản hồi từ Gemini.\n');
    const rawText = response.text;
    extractedData = JSON.parse(rawText);
  } catch (err) {
    console.error('❌ Lỗi khi gọi Gemini API hoặc parse JSON:', err.message);
    if (err.message && err.message.includes('thinkingBudget')) {
      // Thử lại không có thinkingConfig nếu model không hỗ trợ
      console.log('⚠️  Thử lại không dùng thinkingConfig...');
      try {
        const response2 = await ai.models.generateContent({
          model: MODEL,
          contents: [{ role: 'user', parts: contentParts }],
          config: {
            responseMimeType: 'application/json',
            responseSchema: UNIT1_SCHEMA,
          }
        });
        extractedData = JSON.parse(response2.text);
      } catch (err2) {
        console.error('❌ Thử lại cũng thất bại:', err2.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }

  // ── Bước 4: Lưu kết quả ra file JSON ──────────────────────
  console.log('【Bước 3】Lưu kết quả\n');

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(extractedData, null, 2), 'utf-8');

  console.log(`✅ Thành công! Đã lưu vào: ${OUTPUT_FILE}`);
  console.log('\n─── Xem trước nội dung ────────────────────────────────────');
  console.log(`   Unit ID    : ${extractedData.unit_id}`);
  console.log(`   Unit Title : ${extractedData.unit_title}`);
  console.log(`   Từ vựng    : ${extractedData.vocabulary?.length ?? 0} từ`);
  console.log(`   Ngữ pháp   : ${extractedData.grammar?.structure ?? '(không tìm thấy)'}`);
  console.log('   Ví dụ ngữ pháp:');
  (extractedData.grammar?.examples ?? []).forEach((ex, i) => {
    console.log(`     ${i + 1}. ${ex}`);
  });
  console.log('\n─── Danh sách từ vựng ─────────────────────────────────────');
  (extractedData.vocabulary ?? []).forEach((v, i) => {
    console.log(`   ${String(i + 1).padStart(2, '0')}. ${v.word.padEnd(15)} ${v.phonetic.padEnd(15)} → ${v.meaning}`);
    console.log(`       Phát âm: ${v.pronunciation_guide}`);
  });
  console.log('\n═══════════════════════════════════════════════════════════');

  // ── Bước 5: Xóa file đã upload khỏi Gemini (tùy chọn) ─────
  console.log('\n🗑️  Xóa file tạm khỏi Gemini Files API...');
  for (const f of [studentFile, teacherFile]) {
    if (f) {
      try {
        await ai.files.delete(f.name);
        console.log(`   Đã xóa: ${f.name}`);
      } catch (delErr) {
        console.warn(`   ⚠️  Không xóa được ${f.name}: ${delErr.message}`);
      }
    }
  }

  console.log('\n🎉 Hoàn tất!');
}

main().catch(err => {
  console.error('❌ Lỗi không mong đợi:', err);
  process.exit(1);
});
