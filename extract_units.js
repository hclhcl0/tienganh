/**
 * extract_units.js
 * Bóc tách nội dung Unit bất kỳ từ giáo trình "New Round Up 2"
 * Hỗ trợ xoay tua API Keys và tự động cập nhật metadata.
 *
 * Cách chạy:
 *   node extract_units.js --units 3-16
 *   node extract_units.js --all
 *   node extract_units.js --list
 */

import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────
// ĐỌC API KEYS & ROTATOR
// ─────────────────────────────────────────────────────────────
function loadApiKeys() {
  const keys = [];

  // 1. Đọc từ gemini_keys.txt
  const txtPath = path.join(__dirname, 'gemini_keys.txt');
  if (fs.existsSync(txtPath)) {
    const lines = fs.readFileSync(txtPath, 'utf-8').split('\n');
    for (let line of lines) {
      line = line.trim();
      if (line && !line.startsWith('#')) {
        keys.push(line);
      }
    }
  }

  // 2. Đọc từ biến môi trường trong file .env
  let envKeysStr = process.env.GEMINI_API_KEYS;
  let envKeySingle = process.env.GEMINI_API_KEY;

  if (!envKeysStr || !envKeySingle) {
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf-8');
      for (const line of envContent.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('GEMINI_API_KEYS=')) {
          envKeysStr = trimmed.substring('GEMINI_API_KEYS='.length).trim();
        } else if (trimmed.startsWith('GEMINI_API_KEY=')) {
          envKeySingle = trimmed.substring('GEMINI_API_KEY='.length).trim();
        }
      }
    }
  }

  if (envKeysStr) {
    for (let k of envKeysStr.split(',')) {
      k = k.trim();
      if (k && !keys.includes(k)) {
        keys.push(k);
      }
    }
  }

  if (envKeySingle && !keys.includes(envKeySingle)) {
    keys.push(envKeySingle);
  }

  return keys;
}

class ApiKeyRotator {
  constructor(keys) {
    if (!keys || keys.length === 0) {
      console.error('❌ Lỗi: Không tìm thấy bất kỳ GEMINI_API_KEY nào.');
      console.error('   Vui lòng điền vào file gemini_keys.txt hoặc tạo file .env với GEMINI_API_KEY=your_key');
      process.exit(1);
    }
    this.keys = keys;
    this.currentIndex = 0;
    console.log(`🔑 Nạp thành công ${keys.length} API Keys.`);
  }

  getCurrentKey() {
    return this.keys[this.currentIndex];
  }

  getGenAI() {
    const key = this.getCurrentKey();
    const masked = key.length > 8 ? `${key.substring(0, 4)}...${key.substring(key.length - 4)}` : '***';
    console.log(`📡 Sử dụng API Key [Index: ${this.currentIndex}]: ${masked}`);
    return new GoogleGenAI({ apiKey: key });
  }

  rotate() {
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
    const key = this.getCurrentKey();
    const masked = key.length > 8 ? `${key.substring(0, 4)}...${key.substring(key.length - 4)}` : '***';
    console.log(`🔄 Xoay tua sang API Key tiếp theo [Index: ${this.currentIndex}]: ${masked}`);
  }
}

// ─────────────────────────────────────────────────────────────
// CẤU HÌNH & FILES
// ─────────────────────────────────────────────────────────────
const STUDENT_PDF = path.join(__dirname, "New Round Up 2 - Student's Book.pdf");
const TEACHER_PDF = path.join(__dirname, "New Round Up 2 - Teacher's Book.pdf");
const OUTPUT_DIR = path.join(__dirname, 'webapp/public/data/units');
const METADATA_FILE = path.join(OUTPUT_DIR, 'metadata.json');
const MODEL = 'gemini-2.5-flash';

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Cache lưu trữ các file đã upload tương ứng với từng API Key
// Map structure: apiKeyString -> { studentFile, teacherFile }
const uploadedFilesCache = new Map();

// ─────────────────────────────────────────────────────────────
// SCHEMA JSON
// ─────────────────────────────────────────────────────────────
const UNIT_SCHEMA = {
  type: 'object',
  properties: {
    unit_id: { type: 'integer', description: 'Số thứ tự của Unit (ví dụ: 2)' },
    unit_title: { type: 'string', description: 'Tên/tiêu đề của Unit' },
    emoji: { type: 'string', description: 'Một emoji ngộ nghĩnh đại diện cho bài học này' },
    color: { 
      type: 'string', 
      description: 'CSS gradient class cho bài học, ví dụ: "from-sky-400 to-blue-600", "from-emerald-400 to-teal-600", "from-pink-500 to-rose-600", "from-amber-400 to-orange-500", "from-violet-400 to-purple-600"' 
    },
    vocabulary: {
      type: 'array',
      description: 'Danh sách các từ vựng chính được dạy trong Unit này (ít nhất 20 từ)',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string', description: 'Từ tiếng Anh' },
          meaning: { type: 'string', description: 'Nghĩa tiếng Việt của từ phù hợp ngữ cảnh' },
          phonetic: { type: 'string', description: 'Phiên âm IPA chính xác' },
          pronunciation_guide: { type: 'string', description: 'Hướng dẫn phát âm đơn giản bằng tiếng Việt (ví dụ: "đọc như bét-ch")' }
        },
        required: ['word', 'meaning', 'phonetic', 'pronunciation_guide']
      }
    },
    grammar: {
      type: 'object',
      description: 'Cấu trúc ngữ pháp chính được dạy trong Unit này',
      properties: {
        structure: { type: 'string', description: 'Công thức/quy tắc ngữ pháp viết rõ ràng, có chia nhóm 1., 2. nếu có nhiều cấu trúc' },
        examples: { type: 'array', items: { type: 'string' }, description: 'Các ví dụ minh họa cấu trúc ngữ pháp' }
      },
      required: ['structure', 'examples']
    },
    listening_passages: {
      type: 'array',
      description: 'Tạo đúng 3 bài đọc/nghe ngắn vui vẻ (kèm câu hỏi) sử dụng từ vựng/ngữ pháp Unit này',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string', description: 'Tiêu đề bài đọc' },
          emoji: { type: 'string', description: 'Emoji bài đọc' },
          color: { type: 'string', description: 'CSS gradient class cho bài đọc' },
          sentences: {
            type: 'array',
            items: { type: 'string' },
            description: 'Danh sách các câu đơn giản ghép thành bài đọc (10-15 câu)'
          },
          questions: {
            type: 'array',
            description: 'Đúng 10 câu hỏi đọc hiểu (kết hợp trắc nghiệm mc và đúng sai tf)',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                type: { type: 'string', enum: ['mc', 'tf'] },
                question: { type: 'string', description: 'Câu hỏi tiếng Anh' },
                options: { type: 'array', items: { type: 'string' }, description: '4 lựa chọn cho trắc nghiệm mc, để trống nếu là tf' },
                correct: { type: 'string', description: 'Đáp án đúng. Nếu type="mc" thì là chuỗi đáp án đúng (phải khớp chính xác 1 trong các options). Nếu type="tf" thì là "true" hoặc "false" (dạng chuỗi)' }
              },
              required: ['id', 'type', 'question', 'correct']
            }
          }
        },
        required: ['id', 'title', 'emoji', 'color', 'sentences', 'questions']
      }
    },
    scramble_sentences: {
      type: 'array',
      description: 'Tạo đúng 15 câu tiếng Anh ngắn sử dụng cấu trúc ngữ pháp Unit này để xếp từ',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          words: {
            type: 'array',
            items: { type: 'string' },
            description: 'Các từ trong câu viết theo thứ tự chuẩn, bao gồm cả dấu câu ở cuối (ví dụ: ["She", "is", "a", "girl", "."])'
          },
          hint: { type: 'string', description: 'Nghĩa tiếng Việt của câu' }
        },
        required: ['id', 'words', 'hint']
      }
    },
    qa_questions: {
      type: 'array',
      description: 'Tạo đúng 15 câu trắc nghiệm tình huống dạng hỏi-đáp ngắn phản xạ ngữ pháp Unit này',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          situation: { type: 'string', description: 'Mô tả tình huống tiếng Việt giải thích ngữ cảnh để bé chọn câu phản xạ thích hợp' },
          question: { type: 'string', description: 'Câu hỏi tiếng Anh' },
          answers: { type: 'array', items: { type: 'string' }, description: '4 lựa chọn trả lời ngắn' },
          correct: { type: 'string', description: 'Câu trả lời đúng (khớp 1 trong 4 answers)' },
          explanation: { type: 'string', description: 'Giải thích ngắn gọn tại sao đúng/sai bằng tiếng Việt' }
        },
        required: ['id', 'situation', 'question', 'answers', 'correct', 'explanation']
      }
    }
  },
  required: ['unit_id', 'unit_title', 'emoji', 'color', 'vocabulary', 'grammar', 'listening_passages', 'scramble_sentences', 'qa_questions']
};

// ─────────────────────────────────────────────────────────────
// HELPERS GỌI API AN TOÀN & QUẢN LÝ FILE
// ─────────────────────────────────────────────────────────────
async function executeApiCall(rotator, apiFn, maxRetries = 5) {
  let attempt = 0;
  while (attempt < maxRetries) {
    const ai = rotator.getGenAI();
    try {
      return await apiFn(ai);
    } catch (err) {
      const errMsg = err.message || '';
      console.error(`⚠️ Lỗi API (Lần thử ${attempt + 1}/${maxRetries}):`, errMsg);

      const isQuotaError = errMsg.includes('RESOURCE_EXHAUSTED') || 
                           errMsg.includes('429') || 
                           errMsg.includes('Quota exceeded') ||
                           errMsg.includes('rate limit');

      if (isQuotaError && rotator.keys.length > 1) {
        console.log('🚨 Hết quota của key hiện tại! Đang xoay tua sang key tiếp theo...');
        rotator.rotate();
      } else if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('invalid api key')) {
        console.log('🚨 API Key không hợp lệ! Đang xoay tua sang key tiếp theo...');
        rotator.rotate();
      } else {
        console.log('🚨 Gặp lỗi hệ thống. Chờ 5 giây trước khi thử lại...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
      attempt++;
    }
  }
  throw new Error('❌ Tất cả API Keys đều thất bại hoặc quá số lần thử lại.');
}

async function uploadPdfFileWithKey(ai, pdfPath, displayName) {
  if (!fs.existsSync(pdfPath)) {
    console.warn(`⚠️ Không tìm thấy file: ${pdfPath}`);
    return null;
  }
  console.log(`   [Upload File] Đang tải "${path.basename(pdfPath)}" lên Gemini Files API...`);
  return await ai.files.upload({
    file: pdfPath,
    config: {
      mimeType: 'application/pdf',
      displayName,
    }
  });
}

// Lấy (hoặc upload nếu chưa có) các file PDF cho API Key hiện tại
async function getFilesForCurrentKey(rotator) {
  const currentKey = rotator.getCurrentKey();
  if (uploadedFilesCache.has(currentKey)) {
    return uploadedFilesCache.get(currentKey);
  }

  const ai = rotator.getGenAI();
  console.log(`📤 Phát hiện API Key mới. Bắt đầu upload PDF cho Project thuộc Key này...`);
  
  const studentFile = await uploadPdfFileWithKey(ai, STUDENT_PDF, "New Round Up 2 - Student Book");
  const teacherFile = await uploadPdfFileWithKey(ai, TEACHER_PDF, "New Round Up 2 - Teacher Book");

  const files = { studentFile, teacherFile };
  uploadedFilesCache.set(currentKey, files);
  console.log(`✅ Upload thành công tài liệu cho API Key hiện tại.`);
  return files;
}

// Xóa tất cả các file đã upload trên mọi API Key
async function cleanUpAllUploadedFiles() {
  console.log('\n🗑️  Đang dọn dẹp các file tạm đã upload trên tất cả API Keys...');
  for (const [key, files] of uploadedFilesCache.entries()) {
    const ai = new GoogleGenAI({ apiKey: key });
    const keyMasked = key.length > 8 ? `...${key.substring(key.length - 4)}` : '***';
    
    if (files.studentFile) {
      try {
        await ai.files.delete({ name: files.studentFile.name });
        console.log(`   Đã xóa file Student trên Key: ${keyMasked}`);
      } catch (e) {
        console.warn(`   ⚠️ Không xóa được file Student trên Key ${keyMasked}: ${e.message}`);
      }
    }
    if (files.teacherFile) {
      try {
        await ai.files.delete({ name: files.teacherFile.name });
        console.log(`   Đã xóa file Teacher trên Key: ${keyMasked}`);
      } catch (e) {
        console.warn(`   ⚠️ Không xóa được file Teacher trên Key ${keyMasked}: ${e.message}`);
      }
    }
  }
  uploadedFilesCache.clear();
}

// ─────────────────────────────────────────────────────────────
// CẬP NHẬT METADATA
// ─────────────────────────────────────────────────────────────
function updateMetadata(unitId, unitTitle, color, emoji) {
  let metadata = [];
  if (fs.existsSync(METADATA_FILE)) {
    try {
      metadata = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf8'));
    } catch (e) {
      console.warn('⚠️ Lỗi đọc metadata.json, tạo mới.');
    }
  }

  const existingIdx = metadata.findIndex(m => m.unit_id === unitId);
  const entry = {
    unit_id: unitId,
    unit_title: unitTitle,
    color: color || "from-violet-500 to-purple-600",
    emoji: emoji || "📖"
  };

  if (existingIdx >= 0) {
    metadata[existingIdx] = entry;
  } else {
    metadata.push(entry);
  }

  metadata.sort((a, b) => a.unit_id - b.unit_id);
  fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`📝 Cập nhật thành công metadata cho Unit ${unitId} vào metadata.json`);
}

// ─────────────────────────────────────────────────────────────
// HÀM CHÍNH TRÍCH XUẤT 1 UNIT
// ─────────────────────────────────────────────────────────────
async function extractUnit(rotator, unitId) {
  console.log(`\n============================================================`);
  console.log(`🚀 BẮT ĐẦU BÓC TÁCH UNIT ${unitId}`);
  console.log(`============================================================`);

  const result = await executeApiCall(rotator, async (ai) => {
    // 1. Đồng bộ file tương thích với API Key đang hoạt động
    const { studentFile, teacherFile } = await getFilesForCurrentKey(rotator);

    // 2. Tạo prompt parts
    const contentParts = [];
    contentParts.push({
      text: `Bạn là trợ lý học tập bóc tách giáo trình tiếng Anh chuyên nghiệp cho trẻ em.
Nhiệm vụ của bạn: Hãy phân tích kỹ nội dung của **Unit ${unitId}** từ giáo trình "New Round Up 2" thông qua 2 file PDF được cung cấp (Student's Book và/hoặc Teacher's Book).

Hãy trả về chính xác cấu trúc dữ liệu JSON bao gồm các trường sau:
1. **unit_id**: Số nguyên = ${unitId}
2. **unit_title**: Tiêu đề tiếng Anh của Unit ${unitId}.
3. **emoji**: Một emoji ngộ nghĩnh biểu diễn cho Unit.
4. **color**: CSS gradient class cho bài học (chọn một màu rực rỡ ngẫu nhiên phù hợp).
5. **vocabulary**: Trích xuất tất cả các từ vựng được giới thiệu trong Unit này (tối thiểu 20 từ). Với mỗi từ, cung cấp:
   - word: Từ tiếng Anh
   - meaning: Nghĩa tiếng Việt trong ngữ cảnh bài học
   - phonetic: Phiên âm IPA
   - pronunciation_guide: Hướng dẫn phát âm tiếng Việt dễ hiểu
6. **grammar**: Cấu trúc ngữ pháp chính được dạy trong bài. Gồm structure (công thức, quy tắc có phân chia nhóm rõ ràng) và examples (mảng các câu ví dụ trong sách).
7. **listening_passages**: Tự tạo ra đúng 3 bài đọc ngắn (mỗi bài 10-15 câu đơn giản) dựa theo đúng chủ đề, từ vựng và ngữ pháp của Unit này. Với mỗi bài nghe, tạo đúng 10 câu hỏi đọc hiểu (kết hợp trắc nghiệm lựa chọn 'mc' và đúng/sai 'tf').
8. **scramble_sentences**: Tạo đúng 15 câu tiếng Anh sử dụng cấu trúc của bài học này để bé sắp xếp các từ thành câu hoàn chỉnh. Cung cấp mảng các từ đã được tách đúng thứ tự (ví dụ: ["I", "can", "jump", "."]) và hint nghĩa tiếng Việt.
9. **qa_questions**: Tạo đúng 15 câu trắc nghiệm phản xạ hỏi đáp ngắn bằng tiếng Anh dựa trên tình huống ngữ cảnh mô tả bằng tiếng Việt, giúp bé hiểu cách dùng ngữ pháp bài học.

YÊU CẦU: Trả về ĐÚNG định dạng JSON Schema được cung cấp, không kèm bất kỳ kí tự nào ngoài JSON.`
    });

    if (studentFile) {
      contentParts.push({ fileData: { mimeType: 'application/pdf', fileUri: studentFile.uri } });
    }
    if (teacherFile) {
      contentParts.push({ text: "\nDưới đây là Teacher's Book để tham chiếu bổ sung ngữ pháp:" });
      contentParts.push({ fileData: { mimeType: 'application/pdf', fileUri: teacherFile.uri } });
    }

    console.log(`📡 Đang gửi yêu cầu bóc tách Unit ${unitId} tới Gemini model ${MODEL}... (Thời gian chờ 1-2 phút)`);
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: contentParts }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: UNIT_SCHEMA,
      }
    });
    return JSON.parse(response.text);
  });

  // Ghi kết quả
  const unitFile = path.join(OUTPUT_DIR, `unit_${unitId}.json`);
  fs.writeFileSync(unitFile, JSON.stringify(result, null, 2), 'utf8');
  console.log(`✅ Đã lưu kết quả Unit ${unitId} tại: ${unitFile}`);

  // Cập nhật metadata
  updateMetadata(result.unit_id, result.unit_title, result.color, result.emoji);
  console.log(`🎉 Hoàn tất bóc tách Unit ${unitId}!`);
}

// ─────────────────────────────────────────────────────────────
// CHƯƠNG TRÌNH CHÍNH
// ─────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const keys = loadApiKeys();
  const rotator = new ApiKeyRotator(keys);

  if (args.includes('--list') || args.includes('-l')) {
    console.log('📡 Đang truy vấn cấu trúc sách để in danh sách các Unit...');
    try {
      const res = await executeApiCall(rotator, async (ai) => {
        // Upload file tạm cho phiên chạy hiện tại
        const studentFileTemp = await uploadPdfFileWithKey(ai, STUDENT_PDF, "New Round Up 2 - Student Book List Temp");
        try {
          const listPrompt = "Hãy đọc mục lục (Table of Contents) của cuốn sách này và trả về danh sách tất cả các Unit dưới dạng JSON. Gồm: unit_id (số nguyên) và unit_title (tên bài học). Không cần trả về bất kỳ text nào khác.";
          const response = await ai.models.generateContent({
            model: MODEL,
            contents: [
              { fileData: { mimeType: 'application/pdf', fileUri: studentFileTemp.uri } },
              { text: listPrompt }
            ],
          });
          return response.text;
        } finally {
          if (studentFileTemp) {
            await ai.files.delete({ name: studentFileTemp.name }).catch(() => {});
          }
        }
      });
      console.log('\n--- DANH SÁCH BÀI HỌC TRONG SÁCH ---');
      console.log(res);
    } catch (e) {
      console.error('❌ Thất bại khi lấy danh sách bài học:', e.message);
    }
    return;
  }

  let targetUnits = [];
  if (args.includes('--all') || args.includes('-a')) {
    // Trích xuất toàn bộ 16 bài học
    targetUnits = Array.from({ length: 16 }, (_, i) => i + 1);
  } else {
    // Trích xuất bài học cụ thể hoặc danh sách/khoảng bài
    const unitsIdx = args.indexOf('--units');
    const unitIdx = args.indexOf('--unit');

    if (unitsIdx >= 0) {
      const val = args[unitsIdx + 1];
      if (val.includes('-')) {
        const [start, end] = val.split('-').map(Number);
        for (let i = start; i <= end; i++) {
          targetUnits.push(i);
        }
      } else {
        targetUnits = val.split(',').map(Number);
      }
    } else {
      const unitVal = unitIdx >= 0 ? parseInt(args[unitIdx + 1]) : 1;
      if (isNaN(unitVal) || unitVal < 1) {
        console.error('❌ Unit ID không hợp lệ. Ví dụ: --unit 2 hoặc --units 3-16');
        process.exit(1);
      }
      targetUnits = [unitVal];
    }
  }

  console.log(`📚 Các Unit chuẩn bị bóc tách: ${targetUnits.join(', ')}`);

  // Chạy bóc tách tuần tự các Unit
  try {
    for (const unitId of targetUnits) {
      await extractUnit(rotator, unitId);
    }
  } catch (err) {
    console.error('❌ Quá trình bóc tách bị gián đoạn do lỗi:', err.message);
  } finally {
    // Dọn dẹp tất cả các file đã upload trên toàn bộ các key
    await cleanUpAllUploadedFiles();
    console.log('🎉 Hoàn tất toàn bộ chương trình!');
  }
}

main().catch(err => {
  console.error('❌ Lỗi không mong đợi:', err);
  process.exit(1);
});
