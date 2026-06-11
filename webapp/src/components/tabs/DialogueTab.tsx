"use client";

import { useState, useCallback, useEffect } from "react";
import { Unit } from "@/data/units";

interface DialogueTabProps { unit: Unit; }

// ─── Part 1: Word-order sentences ────────────────────────────────────────────
interface SentenceItem {
  id: number;
  words: string[];   // correct order (displayed shuffled)
  hint?: string;     // Vietnamese hint shown below
}

const SENTENCES: SentenceItem[] = [
  // be – affirmative
  { id:  1, words: ["I", "am", "a", "student", "."],           hint: "Tôi là một học sinh." },
  { id:  2, words: ["She", "is", "tall", "and", "pretty", "."],hint: "Cô ấy cao và xinh đẹp." },
  { id:  3, words: ["They", "are", "my", "friends", "."],      hint: "Họ là bạn của tôi." },
  // be – negative / question
  { id:  4, words: ["I", "am", "not", "hungry", "."],          hint: "Tôi không đói." },
  { id:  5, words: ["Are", "you", "a", "teacher", "?"],        hint: "Bạn có phải là giáo viên không?" },
  { id:  6, words: ["Is", "he", "ten", "years", "old", "?"],   hint: "Anh ấy mười tuổi phải không?" },
  // have got – affirmative
  { id:  7, words: ["I", "have", "got", "a", "little", "cat", "."],   hint: "Tôi có một con mèo nhỏ." },
  { id:  8, words: ["She", "has", "got", "long", "hair", "."],        hint: "Cô ấy có tóc dài." },
  { id:  9, words: ["They", "have", "got", "a", "big", "house", "."], hint: "Họ có một ngôi nhà to." },
  // have got – negative / question
  { id: 10, words: ["He", "has", "not", "got", "a", "car", "."],      hint: "Anh ấy không có xe ô tô." },
  { id: 11, words: ["Have", "you", "got", "a", "computer", "?"],      hint: "Bạn có máy tính không?" },
  { id: 12, words: ["Has", "it", "got", "small", "ears", "?"],        hint: "Nó có đôi tai nhỏ không?" },
  // can – affirmative / negative / question
  { id: 13, words: ["He", "can", "ride", "a", "horse", "."],          hint: "Anh ấy có thể cưỡi ngựa." },
  { id: 14, words: ["She", "cannot", "swim", "."],                     hint: "Cô ấy không thể bơi." },
  { id: 15, words: ["Can", "you", "climb", "a", "tree", "?"],         hint: "Bạn có thể leo cây không?" },
];

// ─── Part 2: Q&A using Unit 1 grammar ────────────────────────────────────────
interface QAItem {
  id: number;
  situation: string;      // Vietnamese context
  question: string;       // English question asked
  answers: string[];      // 4 options
  correct: string;
  explanation: string;    // why it's correct
}

const QA_ITEMS: QAItem[] = [
  // verb be
  { id: 1,  situation: "Ban la hoc sinh, ai do hoi ban:", question: "Are you a student?",
    answers: ["Yes, I am.", "Yes, I is.", "Yes, I have.", "Yes, I can."], correct: "Yes, I am.",
    explanation: "Cau hoi dung are, tra loi xac nhan: Yes, I am." },
  { id: 2,  situation: "Tim KHONG phai giao vien. Ai do hoi:", question: "Is Tim a teacher?",
    answers: ["No, he is not.", "No, he has not.", "No, he cannot.", "No, he does not."], correct: "No, he is not.",
    explanation: "Cau hoi dung is, phu dinh la is not -> No, he is not." },
  { id: 3,  situation: "Alice va Tim DANG o cung phong. Ai do hoi:", question: "Are Alice and Tim in the same room?",
    answers: ["Yes, they are.", "Yes, they is.", "Yes, they have.", "Yes, they can."], correct: "Yes, they are.",
    explanation: "Chu ngu so nhieu dung are, xac nhan: Yes, they are." },
  { id: 4,  situation: "Con meo dang o trong vuon. Ai do hoi:", question: "Is the cat in the garden?",
    answers: ["Yes, it is.", "Yes, it are.", "Yes, it has.", "Yes, it can."], correct: "Yes, it is.",
    explanation: "Vat, do vat dung it, xac nhan: Yes, it is." },
  // have got
  { id: 5,  situation: "Ban CO mot con meo. Ai do hoi:", question: "Have you got a cat?",
    answers: ["Yes, I have.", "Yes, I am.", "Yes, I can.", "Yes, I got."], correct: "Yes, I have.",
    explanation: "Cau hoi have got, tra loi xac nhan: Yes, I have." },
  { id: 6,  situation: "Con cho KHONG co tai nho. Ai do hoi:", question: "Has it got small ears?",
    answers: ["No, it has not.", "No, it is not.", "No, it cannot.", "No, it does not."], correct: "No, it has not.",
    explanation: "Cau hoi has got, phu dinh: No, it has not." },
  { id: 7,  situation: "Chuck CO xe dap do. Ai do hoi:", question: "Has Chuck got a red bike?",
    answers: ["Yes, he has.", "Yes, he is.", "Yes, he can.", "Yes, he does."], correct: "Yes, he has.",
    explanation: "Has got ngoi thu 3, xac nhan: Yes, he has." },
  { id: 8,  situation: "Pat va Chuck KHONG co o to. Ai do hoi:", question: "Have Pat and Chuck got a car?",
    answers: ["No, they have not.", "No, they are not.", "No, they cannot.", "No, they do not."], correct: "No, they have not.",
    explanation: "So nhieu voi have got, phu dinh: No, they have not." },
  { id: 9,  situation: "Alice CO toc dai. Ai do hoi:", question: "Has Alice got long hair?",
    answers: ["Yes, she has.", "Yes, she is.", "Yes, she can.", "Yes, she does."], correct: "Yes, she has.",
    explanation: "Has got ngoi nu thu 3, xac nhan: Yes, she has." },
  // can
  { id: 10, situation: "Ban CO THE boi. Ai do hoi:", question: "Can you swim?",
    answers: ["Yes, I can.", "Yes, I am.", "Yes, I have.", "Yes, I do."], correct: "Yes, I can.",
    explanation: "Cau hoi can, xac nhan: Yes, I can." },
  { id: 11, situation: "Fatimah KHONG THE cuoi ngua. Ai do hoi:", question: "Can Fatimah ride a horse?",
    answers: ["No, she cannot.", "No, she is not.", "No, she has not.", "No, she does not."], correct: "No, she cannot.",
    explanation: "Cau hoi can, phu dinh: No, she cannot." },
  { id: 12, situation: "Ian CO THE leo cay. Ai do hoi:", question: "Can Ian climb a tree?",
    answers: ["Yes, he can.", "Yes, he is.", "Yes, he has.", "Yes, he does."], correct: "Yes, he can.",
    explanation: "Can ngoi thu 3 so it, xac nhan: Yes, he can." },
  { id: 13, situation: "Chung toi KHONG THE truot pa-tanh. Ai do hoi:", question: "Can you and Tim skate?",
    answers: ["No, we cannot.", "No, we are not.", "No, we have not.", "No, we do not."], correct: "No, we cannot.",
    explanation: "Can voi chu ngu we, phu dinh: No, we cannot." },
  // mixed review
  { id: 14, situation: "Alice KHONG nho (Alice cao). Ai do hoi:", question: "Is Alice short?",
    answers: ["No, she is not.", "No, she has not.", "No, she cannot.", "No, she will not."], correct: "No, she is not.",
    explanation: "Mo ta ngoai hinh dung be, phu dinh is not cho ngoi thu 3." },
  { id: 15, situation: "Tim dang vui ve. Ai do hoi:", question: "Is Tim happy?",
    answers: ["Yes, he is.", "Yes, he has.", "Yes, he can.", "Yes, he are."], correct: "Yes, he is.",
    explanation: "Mo ta trang thai dung be, Yes, he is cho ngoi thu 3." },
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ════════════════════════════════════════════════════════════════════════════
// PART 1 – Word Order Game
// ════════════════════════════════════════════════════════════════════════════
function WordOrderGame({ unit, sentences }: { unit: Unit; sentences: SentenceItem[] }) {
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [scrambled, setScrambled] = useState<{ word: string; id: number }[]>([]);
  const [built, setBuilt] = useState<{ word: string; id: number }[]>([]);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<number>>(new Set());
  const [showHint, setShowHint] = useState(false);

  // Reset state when unit or sentences list changes
  useEffect(() => {
    setSentenceIdx(0);
    setCompletedIds(new Set());
    setScore(0);
  }, [unit, sentences]);

  const current = sentences[sentenceIdx] || sentences[0];

  // Build shuffled word chips whenever sentence changes
  useEffect(() => {
    if (!current) return;
    const chips = current.words.map((w, i) => ({ word: w, id: i }));
    setScrambled(shuffle(chips));
    setBuilt([]);
    setStatus("idle");
    setShowHint(false);
  }, [sentenceIdx, current]);

  const pickWord = (chip: { word: string; id: number }) => {
    if (status !== "idle") return;
    setScrambled(s => s.filter(c => c.id !== chip.id));
    setBuilt(b => [...b, chip]);
  };

  const removeWord = (chip: { word: string; id: number }) => {
    if (status !== "idle") return;
    setBuilt(b => b.filter(c => c.id !== chip.id));
    setScrambled(s => [...s, chip]);
  };

  const handleCheck = () => {
    if (built.length === 0) return;
    const answer = built.map(c => c.word).join(" ");
    const correct = current.words.join(" ");
    if (answer === correct) {
      setStatus("correct");
      if (!completedIds.has(current.id)) {
        setScore(s => s + 10);
        setCompletedIds(prev => new Set(prev).add(current.id));
      }
    } else {
      setStatus("wrong");
    }
  };

  const handleReset = () => {
    const chips = current.words.map((w, i) => ({ word: w, id: i }));
    setScrambled(shuffle(chips));
    setBuilt([]);
    setStatus("idle");
  };

  const goTo = (idx: number) => setSentenceIdx(idx);

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto">
      {/* Score + progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-white border-2 border-violet-100 rounded-2xl px-4 py-2 flex items-center gap-2">
          <span className="text-xl">⭐</span>
          <div>
            <p className="text-xs text-gray-400 font-bold">Điểm số</p>
            <p className="font-black text-violet-700 text-xl">{score}</p>
          </div>
        </div>
        <div className="flex-1 bg-white border-2 border-violet-100 rounded-2xl px-4 py-2 flex items-center gap-2">
          <span className="text-xl">✅</span>
          <div>
            <p className="text-xs text-gray-400 font-bold">Hoàn thành</p>
            <p className="font-black text-emerald-600 text-xl">{completedIds.size}/{sentences.length}</p>
          </div>
        </div>
        <button
          onClick={() => setShowHint(h => !h)}
          className="bg-amber-100 border-2 border-amber-200 text-amber-700 font-black px-4 py-3 rounded-2xl text-sm hover:bg-amber-200 transition-all active:scale-95"
        >
          {showHint ? "🙈 Ẩn gợi ý" : "💡 Gợi ý"}
        </button>
      </div>

      {/* Sentence card */}
      <div className={`bg-white rounded-3xl border-2 shadow-lg overflow-hidden transition-all duration-300 ${
        status === "correct" ? "border-emerald-400" : status === "wrong" ? "border-rose-400" : "border-violet-200"
      }`}>
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-between">
          <p className="text-white font-black text-base">📝 Câu {sentenceIdx + 1} / {sentences.length}</p>
          {status === "correct" && <span className="bg-emerald-400 text-white font-black text-sm px-3 py-1 rounded-full animate-bounce-in">✅ Chính xác!</span>}
          {status === "wrong" && <span className="bg-rose-400 text-white font-black text-sm px-3 py-1 rounded-full animate-shake">❌ Thử lại!</span>}
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Hint */}
          {showHint && current.hint && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-4 py-2">
              <p className="text-amber-700 font-bold text-sm">🇻🇳 {current.hint}</p>
            </div>
          )}

          {/* Correct answer reveal */}
          {status === "wrong" && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-4 py-2">
              <p className="text-emerald-700 text-sm font-bold">
                ✅ Câu đúng: <span className="font-black">{current.words.join(" ")}</span>
              </p>
            </div>
          )}

          {/* Building area */}
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-2">✏️ Câu của bạn:</p>
            <div
              className={`min-h-[60px] border-2 border-dashed rounded-2xl px-4 py-3 flex flex-wrap gap-2 items-center transition-all ${
                status === "correct" ? "border-emerald-400 bg-emerald-50"
                : status === "wrong" ? "border-rose-300 bg-rose-50"
                : built.length > 0 ? "border-violet-400 bg-violet-50" : "border-gray-300 bg-gray-50"
              }`}
            >
              {built.length === 0 && (
                <p className="text-gray-400 text-sm font-semibold">Nhấn các từ bên dưới để xây câu...</p>
              )}
              {built.map((chip) => (
                <button
                  key={chip.id}
                  onClick={() => removeWord(chip)}
                  className={`px-3 py-1.5 rounded-xl font-black text-base transition-all hover:scale-105 active:scale-95 shadow-sm ${
                    status === "correct" ? "bg-emerald-500 text-white cursor-default"
                    : status === "wrong" ? "bg-rose-400 text-white cursor-default"
                    : "bg-violet-500 text-white hover:bg-violet-600"
                  }`}
                >
                  {chip.word}
                </button>
              ))}
            </div>
          </div>

          {/* Scrambled words */}
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-2">🔤 Từ có sẵn:</p>
            <div className="flex flex-wrap gap-2 min-h-[44px]">
              {scrambled.map((chip) => (
                <button
                  key={chip.id}
                  onClick={() => pickWord(chip)}
                  className="px-4 py-2 bg-white border-2 border-violet-200 text-violet-700 rounded-xl font-black text-base hover:border-violet-400 hover:bg-violet-50 hover:scale-105 active:scale-95 transition-all duration-150 shadow-sm"
                >
                  {chip.word}
                </button>
              ))}
              {scrambled.length === 0 && status === "idle" && (
                <p className="text-gray-400 text-sm font-semibold italic">Tất cả từ đã được xếp ↑</p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleReset}
              className="px-4 py-2.5 rounded-2xl bg-gray-100 border-2 border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-200 transition-all active:scale-95"
            >
              🔄 Xóa hết
            </button>
            {status === "idle" ? (
              <button
                onClick={handleCheck}
                disabled={scrambled.length > 0}
                className={`flex-1 py-2.5 rounded-2xl font-black text-base transition-all ${
                  scrambled.length === 0
                    ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md hover:scale-[1.02] active:scale-95"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                {scrambled.length === 0 ? "✅ Kiểm tra" : `Còn ${scrambled.length} từ chưa xếp`}
              </button>
            ) : (
              <button
                onClick={() => {
                  if (sentenceIdx < sentences.length - 1) goTo(sentenceIdx + 1);
                  else handleReset();
                }}
                className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-black text-base hover:scale-[1.02] active:scale-95 transition-all shadow-md"
              >
                {sentenceIdx < sentences.length - 1 ? "→ Câu tiếp theo" : "🎉 Hoàn thành!"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sentence navigator dots */}
      <div className="flex flex-wrap gap-2 justify-center">
        {sentences.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => goTo(idx)}
            className={`w-9 h-9 rounded-xl font-black text-sm transition-all hover:scale-110 ${
              sentenceIdx === idx
                ? "bg-violet-600 text-white shadow-md"
                : completedIds.has(s.id)
                ? "bg-emerald-100 text-emerald-700 border-2 border-emerald-300"
                : "bg-white border-2 border-gray-200 text-gray-500 hover:border-violet-400"
            }`}
          >
            {completedIds.has(s.id) ? "✓" : idx + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// PART 2 – Short Answer Q&A
// ════════════════════════════════════════════════════════════════════════════
function ShortAnswerGame({ unit, qaItems }: { unit: Unit; qaItems: QAItem[] }) {
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [doneIds, setDoneIds] = useState<Set<number>>(new Set());

  // Reset state on unit or qaItems list change
  useEffect(() => {
    setQIdx(0);
    setSelected(null);
    setScore(0);
    setDoneIds(new Set());
  }, [unit, qaItems]);

  const q = qaItems[qIdx] || qaItems[0];

  const handleSelect = (ans: string) => {
    if (selected || !q) return;
    setSelected(ans);
    const isCorrect = ans === q.correct;
    if (isCorrect && !doneIds.has(q.id)) {
      setScore(s => s + 10);
      setDoneIds(prev => new Set(prev).add(q.id));
    }
  };

  const goNext = () => {
    setQIdx(i => Math.min(i + 1, qaItems.length - 1));
    setSelected(null);
  };

  const goPrev = () => {
    setQIdx(i => Math.max(i - 1, 0));
    setSelected(null);
  };

  const resetAll = () => {
    setQIdx(0);
    setSelected(null);
    setScore(0);
    setDoneIds(new Set());
  };

  // Parse grammar structures dynamically
  const grammarRules = unit.grammar.structure
    ? unit.grammar.structure.split(/(?=\d\.)/g).map(s => s.trim()).filter(Boolean)
    : [];

  const emojis = ["🟦", "🟩", "🟨", "🟪", "🟧"];

  if (!q) return <div className="text-center p-6 text-gray-400">Không có câu hỏi.</div>;

  return (
    <div className="flex gap-4 max-w-3xl mx-auto">
      {/* Left: Question */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Score */}
        <div className="flex items-center gap-3">
          <div className="bg-white border-2 border-purple-100 rounded-2xl px-4 py-2 flex items-center gap-2">
            <span>⭐</span>
            <p className="font-black text-purple-700 text-xl">{score}</p>
          </div>
          <div className="bg-white border-2 border-purple-100 rounded-2xl px-4 py-2 flex items-center gap-2">
            <span>📋</span>
            <p className="font-black text-gray-600">Câu {qIdx + 1}/{qaItems.length}</p>
          </div>
          <button
            onClick={resetAll}
            className="ml-auto bg-gray-100 border-2 border-gray-200 text-gray-600 font-bold text-sm px-4 py-2 rounded-2xl hover:bg-gray-200 transition-all"
          >
            🔄 Làm lại
          </button>
        </div>

        {/* Question card */}
        <div className={`bg-white rounded-3xl border-2 shadow-lg overflow-hidden transition-all ${
          selected
            ? selected === q.correct ? "border-emerald-400" : "border-rose-400"
            : "border-purple-200"
        }`}>
          <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-4">
            <p className="text-purple-200 text-xs font-bold mb-1">🗣️ Tình huống</p>
            <p className="text-white font-bold text-base">{q.situation}</p>
          </div>
          <div className="px-5 py-4">
            <div className="bg-purple-50 rounded-2xl px-4 py-3 mb-4 text-center">
              <p className="text-purple-700 text-xs font-bold mb-1">❓ Câu hỏi được hỏi:</p>
              <p className="text-purple-900 font-black text-2xl">{q.question}</p>
            </div>
            <p className="text-gray-500 font-bold text-xs uppercase tracking-wide mb-3">
              Chọn câu trả lời đúng:
            </p>
            <div className="flex flex-col gap-2">
              {q.answers.map((ans, i) => {
                const isSelected = selected === ans;
                const isCorrectAns = ans === q.correct;
                const labels = ["A", "B", "C", "D"];
                let cls = "border-2 border-gray-200 bg-white text-gray-700 hover:border-purple-400 hover:bg-purple-50 cursor-pointer";
                if (selected) {
                  if (isCorrectAns) cls = "border-2 border-emerald-400 bg-emerald-50 text-emerald-800 font-black";
                  else if (isSelected) cls = "border-2 border-rose-400 bg-rose-50 text-rose-700 animate-shake";
                  else cls = "border-2 border-gray-100 bg-gray-50 text-gray-300 cursor-default";
                }
                return (
                  <button
                    key={ans}
                    onClick={() => handleSelect(ans)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-base text-left transition-all duration-150 ${cls} ${!selected ? "hover:scale-[1.01] active:scale-95" : ""}`}
                  >
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black flex-shrink-0 ${
                      selected && isCorrectAns ? "bg-emerald-500 text-white"
                      : selected && isSelected ? "bg-rose-500 text-white"
                      : "bg-gray-100 text-gray-500"
                    }`}>{labels[i]}</span>
                    <span className="font-bold">{ans}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanation */}
            {selected && (
              <div className={`mt-4 rounded-2xl px-4 py-3 border-2 animate-bounce-in ${
                selected === q.correct ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
              }`}>
                <p className={`font-black text-sm ${selected === q.correct ? "text-emerald-700" : "text-rose-700"}`}>
                  {selected === q.correct ? "🎉 Chính xác! " : "❌ Chưa đúng! "}
                  <span className="font-bold">{q.explanation}</span>
                </p>
              </div>
            )}
          </div>

          {/* Nav */}
          <div className="flex gap-2 px-5 pb-4">
            <button
              onClick={goPrev}
              disabled={qIdx === 0}
              className="px-4 py-2.5 rounded-2xl bg-gray-100 border-2 border-gray-200 text-gray-600 font-bold text-sm disabled:opacity-40 hover:bg-gray-200 transition-all"
            >
              ← Trước
            </button>
            <button
              onClick={goNext}
              disabled={qIdx === qaItems.length - 1}
              className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-black text-base disabled:opacity-40 hover:scale-[1.01] active:scale-95 transition-all"
            >
              Câu tiếp →
            </button>
          </div>
        </div>

        {/* Dot nav */}
        <div className="flex gap-2 justify-center flex-wrap">
          {qaItems.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => { setQIdx(idx); setSelected(null); }}
              className={`w-9 h-9 rounded-xl font-black text-sm transition-all hover:scale-110 ${
                qIdx === idx ? "bg-purple-600 text-white shadow-md"
                : doneIds.has(item.id) ? "bg-emerald-100 text-emerald-700 border-2 border-emerald-300"
                : "bg-white border-2 border-gray-200 text-gray-500 hover:border-purple-400"
              }`}
            >
              {doneIds.has(item.id) ? "✓" : idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Grammar cheat sheet */}
      <div className="w-64 flex-shrink-0 flex flex-col gap-3">
        <div className="bg-white rounded-3xl border-2 border-purple-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
            <p className="font-black text-purple-700 text-sm flex items-center gap-2">
              📐 {unit.type === "revision" ? "Cú pháp Ôn tập" : `Cú pháp Unit ${unit.unit_id}`}
            </p>
          </div>
          <div className="p-4 flex flex-col gap-3">
            {grammarRules.length > 0 ? (
              grammarRules.map((rule, i) => (
                <div key={i} className="bg-purple-50/60 rounded-2xl px-3 py-2">
                  <p className="text-purple-800 font-bold text-xs leading-relaxed">
                    {emojis[i % emojis.length]} {rule}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-xs italic">Không có hướng dẫn ngữ pháp.</p>
            )}
          </div>
        </div>

        {/* Main grammar from JSON */}
        <div className="bg-white rounded-3xl border-2 border-purple-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
            <p className="font-black text-purple-700 text-sm">📋 Ví dụ từ sách</p>
          </div>
          <div className="p-4">
            <div className="flex flex-col gap-2">
              {unit.grammar.examples && unit.grammar.examples.length > 0 ? (
                unit.grammar.examples.slice(0, 5).map((ex, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-lg bg-purple-100 text-purple-600 text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-gray-700 text-xs font-semibold leading-snug">{ex}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-xs italic">Không có ví dụ.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Main export – two sub-tabs
// ════════════════════════════════════════════════════════════════════════════
export default function DialogueTab({ unit }: DialogueTabProps) {
  const [subTab, setSubTab] = useState<"order" | "qa">("order");

  const scrambleSentences = (unit.scramble_sentences && unit.scramble_sentences.length > 0)
    ? unit.scramble_sentences
    : SENTENCES;

  const qaQuestions = (unit.qa_questions && unit.qa_questions.length > 0)
    ? unit.qa_questions
    : QA_ITEMS;

  return (
    <div className="flex flex-col gap-5">
      {/* Sub-tab switcher */}
      <div className="flex gap-2 bg-white border-2 border-violet-100 p-1.5 rounded-2xl shadow-sm max-w-sm">
        <button
          onClick={() => setSubTab("order")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm transition-all ${
            subTab === "order"
              ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md"
              : "text-gray-500 hover:text-violet-600"
          }`}
        >
          🔤 Sắp xếp từ
        </button>
        <button
          onClick={() => setSubTab("qa")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm transition-all ${
            subTab === "qa"
              ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md"
              : "text-gray-500 hover:text-violet-600"
          }`}
        >
          ❓ Trả lời câu hỏi
        </button>
      </div>

      {/* Content */}
      <div className="tab-content-enter" key={subTab}>
        {subTab === "order" && <WordOrderGame unit={unit} sentences={scrambleSentences} />}
        {subTab === "qa"    && <ShortAnswerGame unit={unit} qaItems={qaQuestions} />}
      </div>
    </div>
  );
}
