"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Unit } from "@/data/units";

// ─── Types ──────────────────────────────────────────────────────────────────
interface McQuestion { id: number; type: "mc"; question: string; options: string[]; correct: string }
interface TfQuestion { id: number; type: "tf"; question: string; correct: boolean | string }
type Question = McQuestion | TfQuestion;

interface Passage {
  id: number; title: string; emoji: string; color: string;
  sentences: string[]; questions: Question[];
}

// ─── Data ───────────────────────────────────────────────────────────────────
const PASSAGES: Passage[] = [
  {
    id: 1, title: "Meet Pat and Chuck!", emoji: "👫", color: "from-sky-400 to-blue-600",
    sentences: [
      "Hi! I am Pat.", "I am ten years old.", "I am a student.",
      "I have got a little cat.", "My cat is small and funny.", "Its name is Max.",
      "This is my friend Chuck.", "He is tall.", "He has got a red bike.",
      "He can ride his bike very fast!", "We are friends.",
      "We can swim and we can jump.", "We are very happy!",
    ],
    questions: [
      { id: 1, type: "mc", question: "How old is Pat?", options: ["Eight", "Nine", "Ten", "Twelve"], correct: "Ten" },
      { id: 2, type: "mc", question: "What has Pat got?", options: ["A dog", "A cat", "A bird", "A fish"], correct: "A cat" },
      { id: 3, type: "mc", question: "What is the cat's name?", options: ["Pat", "Chuck", "Max", "Bob"], correct: "Max" },
      { id: 4, type: "tf",  question: "Chuck is tall.", correct: true },
      { id: 5, type: "tf",  question: "Chuck has got a blue bike.", correct: false },
      { id: 6, type: "mc", question: "Can Pat and Chuck swim?", options: ["Yes, they can.", "No, they can't.", "Only Pat can.", "Only Chuck can."], correct: "Yes, they can." },
      { id: 7, type: "tf",  question: "Pat and Chuck are sad.", correct: false },
      { id: 8, type: "tf",  question: "Max is a big cat.", correct: false },
      { id: 9, type: "mc", question: "What can Pat and Chuck do together?", options: ["Swim and jump", "Ride and swim", "Draw and jump", "Climb and run"], correct: "Swim and jump" },
      { id:10, type: "mc", question: "What colour is Chuck's bike?", options: ["Blue", "Green", "Red", "Yellow"], correct: "Red" },
    ],
  },
  {
    id: 2, title: "Ian and Fatimah", emoji: "🏇", color: "from-emerald-400 to-teal-600",
    sentences: [
      "This is Ian.", "He is my friend.", "Ian can ride a horse.",
      "He is very good at it!", "Ian has got a big horse.", "The horse is brown and beautiful.",
      "This is Fatimah.", "She is a student.", "Fatimah can't ride a horse.",
      "But she can swim very well!", "She has got a red dress.",
      "We are all friends.", "We are very happy!",
    ],
    questions: [
      { id: 1, type: "tf",  question: "Ian can ride a horse.", correct: true },
      { id: 2, type: "mc",  question: "What color is Ian's horse?", options: ["Black", "White", "Brown", "Red"], correct: "Brown" },
      { id: 3, type: "tf",  question: "Fatimah can ride a horse.", correct: false },
      { id: 4, type: "mc",  question: "What can Fatimah do well?", options: ["Ride a horse", "Swim", "Jump", "Skate"], correct: "Swim" },
      { id: 5, type: "mc",  question: "What has Fatimah got?", options: ["A blue dress", "A red dress", "A hat", "A coat"], correct: "A red dress" },
      { id: 6, type: "tf",  question: "Ian and Fatimah are friends.", correct: true },
      { id: 7, type: "tf",  question: "Ian's horse is small.", correct: false },
      { id: 8, type: "mc",  question: "Is Fatimah good at swimming?", options: ["Yes, very well.", "No, not at all.", "A little bit.", "We don't know."], correct: "Yes, very well." },
      { id: 9, type: "mc",  question: "Who is a student in the passage?", options: ["Ian", "Fatimah", "Both of them", "Neither"], correct: "Fatimah" },
      { id:10, type: "tf",  question: "Ian and Fatimah are happy.", correct: true },
    ],
  },
  {
    id: 3, title: "A Day at School", emoji: "🏫", color: "from-violet-400 to-purple-600",
    sentences: [
      "Hello! I am Tim.", "I am a student.", "My teacher is Mrs. Brown.",
      "She is very pretty and kind.", "I have got a big bag.",
      "My bag has got books and a pencil.", "My friend Alice is tall.",
      "She has got long hair.", "Alice can draw very well.",
      "I can't draw, but I can swim!", "We are in the same room.",
      "We are good friends.", "We are happy at school!",
    ],
    questions: [
      { id: 1, type: "mc", question: "What is the teacher's name?", options: ["Mrs. Alice", "Mrs. Tim", "Mrs. Brown", "Mrs. Max"], correct: "Mrs. Brown" },
      { id: 2, type: "tf", question: "Tim has got a small bag.", correct: false },
      { id: 3, type: "mc", question: "What is in Tim's bag?", options: ["Books and a pencil", "Books and a pen", "A ball", "A cat"], correct: "Books and a pencil" },
      { id: 4, type: "tf", question: "Alice has got short hair.", correct: false },
      { id: 5, type: "mc", question: "What can Alice do well?", options: ["Swim", "Ride a bike", "Draw", "Jump"], correct: "Draw" },
      { id: 6, type: "mc", question: "What can Tim do?", options: ["Draw", "Swim", "Ride a horse", "Skate"], correct: "Swim" },
      { id: 7, type: "tf", question: "Tim and Alice are in the same room.", correct: true },
      { id: 8, type: "mc", question: "Can Tim draw?", options: ["Yes, very well.", "No, he can't.", "A little.", "Yes, he can."], correct: "No, he can't." },
      { id: 9, type: "tf", question: "Mrs. Brown is Tim's teacher.", correct: true },
      { id:10, type: "mc", question: "How does Tim describe Mrs. Brown?", options: ["Tall and funny", "Pretty and kind", "Short and scary", "Old and dirty"], correct: "Pretty and kind" },
    ],
  },
];

// ─── Main Component ──────────────────────────────────────────────────────────
export default function ListeningTab({ unit }: ListeningTabProps) {
  const passages = (unit.listening_passages && unit.listening_passages.length > 0)
    ? unit.listening_passages
    : PASSAGES;

  const [passage, setPassage] = useState<Passage>(passages[0]);

  // Sync passage if unit or passages changes
  useEffect(() => {
    setPassage(passages[0]);
  }, [unit, passages]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [curSentence, setCurSentence] = useState(-1);      // -1 = not started
  const [readSentences, setReadSentences] = useState<Set<number>>(new Set());
  const [finished, setFinished] = useState(false);
  const [autoPause, setAutoPause] = useState(false);       // auto-pause every 3 sentences
  const [pausePrompt, setPausePrompt] = useState(false);   // show "answer now!" banner

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [showPassage, setShowPassage] = useState(false);

  // Refs to avoid stale closures inside TTS callbacks
  const isPlayingRef = useRef(false);
  const curIdxRef = useRef(-1);
  const autoPauseRef = useRef(false);

  useEffect(() => { autoPauseRef.current = autoPause; }, [autoPause]);

  // ── Passage change: full reset ────────────────────────────────────────────
  useEffect(() => {
    cancelTTS();
    setIsPlaying(false);
    setCurSentence(-1);
    setReadSentences(new Set());
    setFinished(false);
    setPausePrompt(false);
    setAnswers({});
    setChecked(false);
    curIdxRef.current = -1;
    setShowPassage(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passage]);

  // ── TTS helpers ───────────────────────────────────────────────────────────
  const cancelTTS = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const speakSentence = useCallback((sentences: string[], idx: number) => {
    if (idx >= sentences.length) {
      // All done
      setIsPlaying(false);
      isPlayingRef.current = false;
      setCurSentence(-1);
      setFinished(true);
      return;
    }

    // Auto-pause every 3 sentences (checkpoints: after sentence 3, 6, 9…)
    if (autoPauseRef.current && idx > 0 && idx % 3 === 0 && isPlayingRef.current) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      setCurSentence(idx);           // keep highlight on next sentence
      curIdxRef.current = idx;
      setPausePrompt(true);
      return;
    }

    setCurSentence(idx);
    curIdxRef.current = idx;

    const utter = new SpeechSynthesisUtterance(sentences[idx]);
    utter.lang = "en-US";
    utter.rate = 0.75;
    utter.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    const eng = voices.find(v => v.lang.startsWith("en") && /female|zira|samantha|karen/i.test(v.name))
      || voices.find(v => v.lang.startsWith("en"));
    if (eng) utter.voice = eng;

    utter.onend = () => {
      setReadSentences(prev => { const n = new Set(prev); n.add(idx); return n; });
      if (isPlayingRef.current) speakSentence(sentences, idx + 1);
    };

    window.speechSynthesis.speak(utter);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Play / Pause / Resume ─────────────────────────────────────────────────
  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      // Pause
      cancelTTS();
      setIsPlaying(false);
      isPlayingRef.current = false;
    } else {
      // Play / Resume from current position
      let startIdx = curIdxRef.current < 0 ? 0 : curIdxRef.current;
      
      if (finished) {
        startIdx = 0;
        setFinished(false);
        setReadSentences(new Set());
      }
      
      setIsPlaying(true);
      isPlayingRef.current = true;
      setPausePrompt(false);
      speakSentence(passage.sentences, startIdx);
    }
  }, [isPlaying, finished, passage.sentences, speakSentence]);

  // Restart from beginning
  const handleRestart = useCallback(() => {
    cancelTTS();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurSentence(-1);
    curIdxRef.current = -1;
    setReadSentences(new Set());
    setFinished(false);
    setPausePrompt(false);
  }, []);

  // Continue after auto-pause
  const handleContinue = useCallback(() => {
    setPausePrompt(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    speakSentence(passage.sentences, curIdxRef.current);
  }, [passage.sentences, speakSentence]);

  // ── Answers ───────────────────────────────────────────────────────────────
  const handleAnswer = (qId: number, val: string) => {
    if (checked) return;
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleCheck = () => {
    cancelTTS();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setChecked(true);
  };

  const handleReset = () => {
    setAnswers({});
    setChecked(false);
    handleRestart();
  };

  const allAnswered = passage.questions.every(q => answers[q.id] !== undefined);
  const correctCount = checked
    ? passage.questions.filter(q =>
        q.type === "mc" ? answers[q.id] === q.correct : answers[q.id] === String(q.correct)
      ).length
    : 0;

  const result = (() => {
    const pct = (correctCount / passage.questions.length) * 100;
    if (pct === 100) return { emoji: "🏆", label: "Hoàn hảo!", color: "text-amber-600", bg: "bg-amber-50 border-amber-300" };
    if (pct >= 70)  return { emoji: "🌟", label: "Rất giỏi!", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-300" };
    if (pct >= 50)  return { emoji: "😊", label: "Khá tốt!", color: "text-blue-600", bg: "bg-blue-50 border-blue-300" };
    return { emoji: "💪", label: "Cố gắng thêm!", color: "text-rose-600", bg: "bg-rose-50 border-rose-300" };
  })();

  // Progress
  const progress = curSentence >= 0
    ? Math.round(((Math.max(curSentence, readSentences.size)) / passage.sentences.length) * 100)
    : finished ? 100 : 0;

  // Vocabulary matched in passage
  const passageText = passage.sentences.join(" ").toLowerCase();
  const matchedVocab = unit.vocabulary.filter(v => passageText.includes(v.word.toLowerCase()));

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="flex gap-4" style={{ minHeight: "calc(100vh - 220px)" }}>

      {/* ══════════════ LEFT: Passage panel ══════════════════════════════ */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">

        {/* Passage selector */}
        <div className="flex gap-2">
          {passages.map(p => (
            <button
              key={p.id}
              onClick={() => setPassage(p)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl border-2 font-bold text-sm transition-all flex-1 justify-center ${
                passage.id === p.id
                  ? "border-sky-400 bg-sky-50 text-sky-700 shadow-sm scale-[1.01]"
                  : "border-gray-200 bg-white text-gray-500 hover:border-sky-300"
              }`}
            >
              <span>{p.emoji}</span>
              <span className="hidden md:inline truncate">{p.title}</span>
              <span className="md:hidden">Bài {p.id}</span>
            </button>
          ))}
        </div>

        {/* Audio controls card */}
        <div
          className="rounded-3xl px-5 py-4 shadow-lg"
          style={{ background: `linear-gradient(135deg, #0EA5E9 0%, #3B82F6 60%, #6366F1 100%)` }}
        >
          {/* Title row */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{passage.emoji}</span>
            <div>
              <p className="text-sky-100 text-xs font-bold">📖 Unit {unit.unit_id} · Bài nghe</p>
              <p className="text-white font-black text-base leading-tight">{passage.title}</p>
            </div>
            {/* Auto-pause toggle */}
            <button
              onClick={() => setAutoPause(a => !a)}
              className={`ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                autoPause ? "bg-amber-400 text-white shadow-md" : "bg-white/20 text-white/80"
              }`}
              title="Tự động dừng sau mỗi 3 câu để bé trả lời"
            >
              {autoPause ? "🔔 Tự dừng: BẬT" : "🔕 Tự dừng: TẮT"}
            </button>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-white/20 rounded-full mb-3 overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-sky-200 text-xs font-semibold mb-3">
            <span>
              {curSentence >= 0 ? `Câu ${curSentence + 1}/${passage.sentences.length}` : finished ? "Đã đọc xong ✅" : "Chưa bắt đầu"}
            </span>
            <span>{progress}%</span>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRestart}
              className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 text-white text-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
              title="Đọc lại từ đầu"
            >⏮</button>

            <button
              onClick={pausePrompt ? handleContinue : handlePlayPause}
              className={`flex-1 h-12 rounded-2xl font-black text-base flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-md ${
                pausePrompt
                  ? "bg-amber-400 text-white animate-pulse"
                  : isPlaying
                  ? "bg-rose-400 text-white"
                  : finished
                  ? "bg-emerald-400 text-white"
                  : "bg-white text-blue-700"
              }`}
            >
              {pausePrompt ? "▶ Nghe tiếp →"
               : isPlaying ? "⏸ Tạm dừng"
               : finished ? "⏮ Nghe lại"
               : curSentence >= 0 ? "▶ Tiếp tục" : "▶ Bắt đầu nghe"}
            </button>
          </div>

          {/* Auto-pause prompt */}
          {pausePrompt && (
            <div className="mt-3 bg-amber-400/30 border border-amber-300/50 rounded-2xl px-4 py-2 text-center">
              <p className="text-white font-black text-sm">
                🔔 Đã dừng! Hãy trả lời câu hỏi bên phải rồi nhấn <strong>"Nghe tiếp"</strong>
              </p>
            </div>
          )}
        </div>

        {/* Passage text */}
        <div className="flex-1 bg-white rounded-3xl border-2 border-sky-100 shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-3 bg-sky-50 border-b border-sky-100 flex items-center justify-between flex-shrink-0">
            <p className="font-black text-sky-700 text-sm flex items-center gap-2">
              <span>📄</span> Nội dung bài đọc
            </p>
            {showPassage ? (
              <button
                onClick={() => setShowPassage(false)}
                className="text-sky-600 hover:text-sky-800 text-xs font-black bg-sky-100 px-2.5 py-1 rounded-lg border border-sky-200 cursor-pointer"
              >
                🙈 Ẩn nội dung
              </button>
            ) : (
              <span className="text-sky-400 text-xs font-semibold">Đang ẩn để bé nghe 🎧</span>
            )}
          </div>
          <div className="p-5 flex-1 overflow-y-auto">
            {showPassage ? (
              <p className="text-gray-700 font-semibold text-lg leading-loose select-none">
                {passage.sentences.map((s, idx) => {
                  const isCurrentSentence = idx === curSentence;
                  const isDone = readSentences.has(idx);
                  return (
                    <span
                      key={idx}
                      className={`inline transition-all duration-300 rounded px-0.5 mr-1 cursor-default ${
                        isCurrentSentence
                          ? "bg-yellow-300 text-yellow-900 font-black ring-2 ring-yellow-400"
                          : isDone
                          ? "text-gray-400"
                          : "text-gray-700"
                      }`}
                    >
                      {s}
                    </span>
                  );
                })}
              </p>
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-[180px] text-center gap-3">
                <span className="text-5xl animate-pulse">🎧</span>
                <p className="text-gray-500 font-black text-sm">
                  Bài đọc đang được ẩn để bé luyện tập nghe tập trung hơn!
                </p>
                <button
                  onClick={() => setShowPassage(true)}
                  className="bg-sky-100 hover:bg-sky-200 text-sky-700 border-2 border-sky-200 font-black px-5 py-2.5 rounded-2xl text-sm transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  👁️ Xem nội dung bài đọc
                </button>
              </div>
            )}
          </div>

          {/* Vocabulary chips */}
          {matchedVocab.length > 0 && (
            <div className="px-5 py-4 border-t border-sky-100 bg-sky-50/50 flex-shrink-0">
              <p className="text-sky-600 text-xs font-black uppercase tracking-wide mb-2">💡 Từ mới trong bài</p>
              <div className="flex flex-wrap gap-2">
                {matchedVocab.map(v => (
                  <span
                    key={v.word}
                    className="bg-white border-2 border-sky-200 text-sky-700 text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm"
                    title={v.pronunciation_guide}
                  >
                    <span className="font-black">{v.word}</span>
                    <span className="text-sky-400 mx-1">{v.phonetic}</span>
                    <span className="text-gray-500">= {v.meaning}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ══════════════ RIGHT: Questions panel ═══════════════════════════ */}
      <div
        className="w-96 flex-shrink-0 flex flex-col gap-3"
        style={{ maxHeight: "calc(100vh - 220px)", overflowY: "auto" }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#FFF8F0] pb-1">
          <div className="bg-white rounded-2xl border-2 border-gray-100 px-4 py-3 flex items-center justify-between shadow-sm">
            <p className="font-black text-gray-700 flex items-center gap-2">
              <span>✏️</span> Câu hỏi
              <span className="bg-sky-100 text-sky-600 text-xs font-black px-2 py-0.5 rounded-full">
                {passage.questions.length} câu
              </span>
            </p>
            {checked && (
              <span className={`font-black text-sm ${result.color}`}>
                {result.emoji} {correctCount}/{passage.questions.length}
              </span>
            )}
          </div>

          {/* Result banner */}
          {checked && (
            <div className={`mt-2 rounded-2xl border-2 px-4 py-3 flex items-center gap-3 ${result.bg} animate-bounce-in`}>
              <span className="text-3xl">{result.emoji}</span>
              <div className="flex-1">
                <p className={`font-black text-base ${result.color}`}>{result.label}</p>
                <p className="text-gray-500 text-xs font-semibold">Đúng {correctCount}/{passage.questions.length} câu</p>
              </div>
              <button
                onClick={handleReset}
                className="bg-white border-2 border-gray-200 text-gray-600 font-black text-xs px-3 py-1.5 rounded-xl hover:scale-105 transition-all"
              >
                🔄 Làm lại
              </button>
            </div>
          )}

          {/* Pause prompt hint */}
          {pausePrompt && !checked && (
            <div className="mt-2 bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-2 text-center animate-pop">
              <p className="text-amber-700 font-black text-sm">🔔 Đã dừng! Hãy trả lời câu hỏi bên dưới</p>
            </div>
          )}
        </div>

        {/* Questions list */}
        <div className="flex flex-col gap-3 pb-4">
          {passage.questions.map((q, qIdx) => {
            const userAnswer = answers[q.id];
            const isCorrect = checked
              ? q.type === "mc" ? userAnswer === q.correct : userAnswer === String(q.correct)
              : null;

            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl border-2 overflow-hidden shadow-sm transition-all duration-200 ${
                  checked
                    ? isCorrect ? "border-emerald-300" : "border-rose-300"
                    : userAnswer ? "border-sky-300" : "border-gray-100"
                }`}
              >
                {/* Question header */}
                <div className="px-4 py-3 flex items-start gap-2.5">
                  <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 mt-0.5 ${
                    checked
                      ? isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      : userAnswer ? "bg-sky-100 text-sky-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    {checked ? (isCorrect ? "✓" : "✗") : qIdx + 1}
                  </span>
                  <p className="font-bold text-gray-800 text-sm leading-snug">{q.question}</p>
                </div>

                {/* True / False */}
                {q.type === "tf" && (
                  <div className="px-4 pb-3 flex gap-2">
                    {(["true", "false"] as const).map((val) => {
                      const label = val === "true" ? "✅ Đúng" : "❌ Sai";
                      const isSelected = userAnswer === val;
                      const isThisCorrect = val === String(q.correct);
                      let cls = "border-2 border-gray-200 bg-gray-50 text-gray-600 hover:border-sky-400 cursor-pointer";
                      if (!checked && isSelected) cls = "border-2 border-sky-500 bg-sky-50 text-sky-800 font-black";
                      if (checked && isThisCorrect) cls = "border-2 border-emerald-400 bg-emerald-50 text-emerald-700 font-black";
                      if (checked && isSelected && !isThisCorrect) cls = "border-2 border-rose-400 bg-rose-50 text-rose-700 animate-shake";
                      if (checked && !isSelected && !isThisCorrect) cls = "border-2 border-gray-100 bg-gray-50 text-gray-300 cursor-default";
                      return (
                        <button
                          key={val}
                          onClick={() => handleAnswer(q.id, val)}
                          className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all duration-150 ${cls} ${!checked ? "hover:scale-[1.02] active:scale-95" : ""}`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multiple choice */}
                {q.type === "mc" && (
                  <div className="px-4 pb-3 grid grid-cols-1 gap-1.5">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = userAnswer === opt;
                      const isThisCorrect = opt === q.correct;
                      const labels = ["A", "B", "C", "D"];
                      let cls = "border-2 border-gray-200 bg-white text-gray-700 hover:border-sky-400 hover:bg-sky-50 cursor-pointer";
                      if (!checked && isSelected) cls = "border-2 border-sky-500 bg-sky-50 text-sky-800 font-black";
                      if (checked && isThisCorrect) cls = "border-2 border-emerald-400 bg-emerald-50 text-emerald-800 font-black";
                      if (checked && isSelected && !isThisCorrect) cls = "border-2 border-rose-400 bg-rose-50 text-rose-700 animate-shake";
                      if (checked && !isSelected && !isThisCorrect) cls = "border-2 border-gray-100 bg-gray-50 text-gray-300 cursor-default";
                      return (
                        <button
                          key={opt}
                          onClick={() => handleAnswer(q.id, opt)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-left transition-all duration-150 ${cls} ${!checked ? "hover:scale-[1.01] active:scale-95" : ""}`}
                        >
                          <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
                            checked && isThisCorrect ? "bg-emerald-500 text-white"
                            : checked && isSelected && !isThisCorrect ? "bg-rose-500 text-white"
                            : "bg-gray-100 text-gray-500"
                          }`}>
                            {labels[oIdx]}
                          </span>
                          <span className="font-semibold">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Wrong answer: show correct */}
                {checked && !isCorrect && (
                  <div className="mx-4 mb-3 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                    <p className="text-emerald-700 text-xs font-bold">
                      ✅ Đáp án: <span className="font-black">
                        {q.type === "mc" ? q.correct : q.correct ? "Đúng ✅" : "Sai ❌"}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Submit */}
          {!checked && (
            <button
              onClick={handleCheck}
              disabled={!allAnswered}
              className={`w-full py-4 rounded-2xl font-black text-base transition-all duration-200 ${
                allAnswered
                  ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-200 hover:scale-[1.02] active:scale-95"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
            >
              {allAnswered
                ? "🎯 Kiểm tra kết quả!"
                : `Còn ${passage.questions.length - Object.keys(answers).length} câu chưa trả lời`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Missing prop type ───────────────────────────────────────────────────────
interface ListeningTabProps { unit: Unit; }
