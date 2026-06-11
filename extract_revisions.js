/**
 * extract_revisions.js
 * Bóc tách nội dung Progress Test / Revision từ giáo trình "New Round Up 2"
 * Hỗ trợ xoay tua API Keys và tự động chèn vào đúng vị trí trong metadata.
 *
 * Cách chạy:
 *   node extract_revisions.js --test 1
 *   node extract_revisions.js --all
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

const uploadedFilesCache = new Map();

// ─────────────────────────────────────────────────────────────
// SCHEMA JSON CHO REVISION
// ─────────────────────────────────────────────────────────────
const REVISION_SCHEMA = {
  type: 'object',
  properties: {
    unit_id: { type: 'integer', description: 'ID của phần ôn tập (ví dụ: 101 cho Progress Test 1, 102 cho Progress Test 2, v.v.)' },
    unit_title: { type: 'string', description: 'Tiêu đề của bài ôn tập (ví dụ: "Progress Test 1 (Units 1-4)")' },
    type: { type: 'string', enum: ['revision'] },
    emoji: { type: 'string', description: 'Emoji đại diện (ví dụ: "🏁")' },
    color: { type: 'string', description: 'CSS gradient class, ví dụ: "from-pink-500 to-rose-600"' },
    vocabulary: {
      type: 'array',
      description: 'Danh sách từ vựng ôn tập lấy từ các bài tập trong phần Progress Test này (tối thiểu 15 từ)',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string', description: 'Từ tiếng Anh' },
          meaning: { type: 'string', description: 'Nghĩa tiếng Việt' },
          phonetic: { type: 'string', description: 'Phiên âm IPA' },
          pronunciation_guide: { type: 'string', description: 'Hướng dẫn đọc tiếng Việt' }
        },
        required: ['word', 'meaning', 'phonetic', 'pronunciation_guide']
      }
    },
    grammar: {
      type: 'object',
      description: 'Tổng hợp cấu trúc ngữ pháp ôn tập',
      properties: {
        structure: { type: 'string', description: 'Tóm tắt các điểm ngữ pháp chính được kiểm tra trong bài ôn tập này' },
        examples: { type: 'array', items: { type: 'string' }, description: 'Ví dụ minh họa' }
      },
      required: ['structure', 'examples']
    },
    quiz_questions: {
      type: 'array',
      description: 'Trích xuất chính xác các bài tập trắc nghiệm chọn đáp án đúng / điền từ từ phần Progress Test trong sách (tối thiểu 15-20 câu)',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          question: { type: 'string', description: 'Câu hỏi tiếng Anh chứa khoảng trống điền từ (ví dụ: "This is ___ apple.")' },
          options: { type: 'array', items: { type: 'string' }, description: '4 lựa chọn' },
          correct: { type: 'string', description: 'Đáp án đúng (khớp chính xác với một trong các options)' },
          explanation: { type: 'string', description: 'Giải thích ngắn gọn quy tắc ngữ pháp bằng tiếng Việt' }
        },
        required: ['id', 'question', 'options', 'correct']
      }
    },
    scramble_sentences: {
      type: 'array',
      description: 'Tạo đúng 15 câu sắp xếp từ dựa trên các cấu trúc ngữ pháp được kiểm tra',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          words: { type: 'array', items: { type: 'string' }, description: 'Mảng các từ viết đúng thứ tự' },
          hint: { type: 'string', description: 'Dịch nghĩa tiếng Việt làm gợi ý' }
        },
        required: ['id', 'words', 'hint']
      }
    },
    qa_questions: {
      type: 'array',
      description: 'Tạo đúng 15 câu trắc nghiệm phản xạ hỏi đáp dựa trên ngữ pháp tổng hợp của bài ôn tập',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          situation: { type: 'string', description: 'Tình huống giả định bằng tiếng Việt' },
          question: { type: 'string', description: 'Câu hỏi tiếng Anh' },
          answers: { type: 'array', items: { type: 'string' }, description: '4 lựa chọn trả lời ngắn' },
          correct: { type: 'string', description: 'Lựa chọn đúng' },
          explanation: { type: 'string', description: 'Giải thích bằng tiếng Việt' }
        },
        required: ['id', 'situation', 'question', 'answers', 'correct', 'explanation']
      }
    }
  },
  required: ['unit_id', 'unit_title', 'type', 'emoji', 'color', 'vocabulary', 'grammar', 'quiz_questions', 'scramble_sentences', 'qa_questions']
};

// ─────────────────────────────────────────────────────────────
// HELPERS GỌI API & UPLOAD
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
                           errMsg.includes('Quota exceeded');

      if (isQuotaError && rotator.keys.length > 1) {
        console.log('🚨 Hết quota! Đang xoay tua sang key tiếp theo...');
        rotator.rotate();
      } else {
        console.log('🚨 Chờ 5 giây trước khi thử lại...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
      attempt++;
    }
  }
  throw new Error('❌ Quá số lần thử lại cho phép.');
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

async function getFilesForCurrentKey(rotator) {
  const currentKey = rotator.getCurrentKey();
  if (uploadedFilesCache.has(currentKey)) {
    return uploadedFilesCache.get(currentKey);
  }

  const ai = rotator.getGenAI();
  console.log(`📤 Upload tài liệu cho API Key mới...`);
  const studentFile = await uploadPdfFileWithKey(ai, STUDENT_PDF, "New Round Up 2 - Student Book");
  const teacherFile = await uploadPdfFileWithKey(ai, TEACHER_PDF, "New Round Up 2 - Teacher Book");

  const files = { studentFile, teacherFile };
  uploadedFilesCache.set(currentKey, files);
  return files;
}

async function cleanUpAllUploadedFiles() {
  console.log('\n🗑️  Đang dọn dẹp các file tạm đã upload trên tất cả API Keys...');
  for (const [key, files] of uploadedFilesCache.entries()) {
    const ai = new GoogleGenAI({ apiKey: key });
    if (files.studentFile) {
      try { await ai.files.delete({ name: files.studentFile.name }); } catch (e) {}
    }
    if (files.teacherFile) {
      try { await ai.files.delete({ name: files.teacherFile.name }); } catch (e) {}
    }
  }
  uploadedFilesCache.clear();
}

// ─────────────────────────────────────────────────────────────
// CẬP NHẬT METADATA VỚI VỊ TRÍ PHÙ HỢP
// ─────────────────────────────────────────────────────────────
function updateMetadataWithRevision(unitId, unitTitle, color, emoji) {
  let metadata = [];
  if (fs.existsSync(METADATA_FILE)) {
    try {
      metadata = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf8'));
    } catch (e) {
      console.warn('⚠️ Lỗi đọc metadata.json.');
    }
  }

  const existingIdx = metadata.findIndex(m => m.unit_id === unitId);
  const entry = {
    unit_id: unitId,
    unit_title: unitTitle,
    color: color || "from-pink-500 to-rose-600",
    emoji: emoji || "🏁",
    type: "revision"
  };

  if (existingIdx >= 0) {
    metadata[existingIdx] = entry;
  } else {
    metadata.push(entry);
  }

  // Hàm sắp xếp đặc biệt: Unit 1-4, rồi đến Revision 1 (id: 101), Unit 5-8, Revision 2 (id: 102), v.v.
  metadata.sort((a, b) => {
    // Trích xuất vị trí logic
    const getSortKey = (item) => {
      const id = item.unit_id;
      if (id >= 100) {
        const revNum = id - 100; // e.g. 101 -> 1, 102 -> 2
        return revNum * 4 + 0.5;  // Revision 1 đứng ở vị trí 4.5 (giữa Unit 4 và 5)
      }
      return id;
    };
    return getSortKey(a) - getSortKey(b);
  });

  fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`📝 Cập nhật thành công metadata bài Ôn tập ${unitId} vào metadata.json`);
}

// ─────────────────────────────────────────────────────────────
// HÀM CHÍNH TRÍCH XUẤT 1 BÀI ÔN TẬP
// ─────────────────────────────────────────────────────────────
async function extractRevision(rotator, testNum) {
  const unitId = 100 + testNum; // e.g. Test 1 -> id 101
  const startUnit = (testNum - 1) * 4 + 1;
  const endUnit = testNum * 4;

  console.log(`\n============================================================`);
  console.log(`🚀 BẮT ĐẦU BÓC TÁCH PROGRESS TEST ${testNum} (Units ${startUnit}-${endUnit})`);
  console.log(`============================================================`);

  const result = await executeApiCall(rotator, async (ai) => {
    const { studentFile, teacherFile } = await getFilesForCurrentKey(rotator);

    const contentParts = [];
    contentParts.push({
      text: `Bạn là chuyên gia bóc tách giáo trình tiếng Anh cho trẻ em.
Nhiệm vụ của bạn: Hãy tìm phần **Progress Test ${testNum}** (thường kiểm tra kiến thức từ Unit ${startUnit} đến Unit ${endUnit}) trong 2 file PDF được cung cấp (Student's Book và Teacher's Book).

Hãy bóc tách và tạo dữ liệu ôn tập tổng hợp theo định dạng JSON với các yêu cầu:
1. **unit_id**: Số nguyên = ${unitId}
2. **unit_title**: Đặt tên bài ôn tập là "Progress Test ${testNum} (Units ${startUnit}-${endUnit})"
3. **type**: Chuỗi "revision"
4. **emoji**: Đặt là "🏁"
5. **color**: Chọn một màu gradient rực rỡ (ví dụ: "from-pink-500 to-rose-600", "from-amber-500 to-orange-600", v.v.)
6. **vocabulary**: Trích xuất các từ vựng xuất hiện trong các bài tập của phần Progress Test này (khoảng 15-20 từ).
7. **grammar**: Tóm tắt các điểm ngữ pháp chính được kiểm tra trong bài ôn tập này (phù hợp với các Unit từ ${startUnit} đến ${endUnit}).
8. **quiz_questions**: Trích xuất chính xác toàn bộ các câu hỏi trắc nghiệm điền từ / chọn đáp án từ phần bài tập Progress Test trong sách (khoảng 15-20 câu). Đặt câu hỏi tiếng Anh và 4 lựa chọn, đáp án đúng và giải thích tiếng Việt.
9. **scramble_sentences**: Tạo đúng 15 câu xếp từ tổng hợp ôn tập cấu trúc từ Unit ${startUnit} đến ${endUnit}.
10. **qa_questions**: Tạo đúng 15 câu phản xạ tình huống hỏi đáp ngữ pháp ôn tập tương ứng.

Trả về duy nhất định dạng JSON Schema được cung cấp, không thêm bất kỳ text nào ngoài JSON.`
    });

    if (studentFile) {
      contentParts.push({ fileData: { mimeType: 'application/pdf', fileUri: studentFile.uri } });
    }
    if (teacherFile) {
      contentParts.push({ text: "\nDưới đây là Teacher's Book để đối chiếu đáp án:" });
      contentParts.push({ fileData: { mimeType: 'application/pdf', fileUri: teacherFile.uri } });
    }

    console.log(`📡 Đang gửi yêu cầu bóc tách Progress Test ${testNum} tới Gemini model ${MODEL}... (Thời gian chờ 1-2 phút)`);
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: contentParts }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: REVISION_SCHEMA,
      }
    });
    return JSON.parse(response.text);
  });

  // Ghi file JSON bài học
  const destFile = path.join(OUTPUT_DIR, `unit_${unitId}.json`);
  fs.writeFileSync(destFile, JSON.stringify(result, null, 2), 'utf8');
  console.log(`✅ Đã lưu kết quả tại: ${destFile}`);

  // Cập nhật metadata
  updateMetadataWithRevision(result.unit_id, result.unit_title, result.color, result.emoji);
  console.log(`🎉 Hoàn tất bóc tách Progress Test ${testNum}!`);
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const keys = loadApiKeys();
  const rotator = new ApiKeyRotator(keys);

  let targetTests = [];
  if (args.includes('--all') || args.includes('-a')) {
    targetTests = [1, 2, 3, 4];
  } else {
    const testIdx = args.indexOf('--test');
    const testVal = testIdx >= 0 ? parseInt(args[testIdx + 1]) : 1;
    if (isNaN(testVal) || testVal < 1 || testVal > 4) {
      console.error('❌ Vui lòng cung cấp số thứ tự Progress Test hợp lệ (1-4). Ví dụ: --test 1');
      process.exit(1);
    }
    targetTests = [testVal];
  }

  try {
    for (const testNum of targetTests) {
      await extractRevision(rotator, testNum);
    }
  } catch (err) {
    console.error('❌ Tiến trình bị gián đoạn:', err.message);
  } finally {
    await cleanUpAllUploadedFiles();
    console.log('🎉 Hoàn tất chương trình!');
  }
}

main().catch(err => {
  console.error('❌ Lỗi không mong đợi:', err);
  process.exit(1);
});
