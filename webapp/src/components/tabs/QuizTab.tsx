"use client";

import { useState, useEffect, useCallback } from "react";
import { Unit } from "@/data/units";
import { saveAttempt } from "@/data/progress";

interface QuizTabProps {
  unit: Unit;
}

interface Question {
  wordIdx: number;
  question: string;  // English word or grammar question
  correct: string;   // Correct Vietnamese meaning or option
  options: string[]; // 4 options (shuffled)
  explanation?: string; // Optional explanation
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

const QUESTION_COUNT = 20; // Tổng số câu hỏi mỗi lượt (tối đa = số từ vựng)

export default function QuizTab({ unit }: QuizTabProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [answered, setAnswered] = useState<Record<number, "correct" | "wrong">>({});
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const buildQuestions = useCallback(() => {
    if (unit.quiz_questions && unit.quiz_questions.length > 0 && unit.type !== "revision") {
      const qs: Question[] = unit.quiz_questions.map((q, idx) => ({
        wordIdx: idx,
        question: q.question,
        correct: q.correct,
        options: q.options,
        explanation: q.explanation,
      }));
      setQuestions(qs);
      setCurrentQ(0);
      setSelected(null);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setDone(false);
      setAnswered({});
      setUserAnswers({});
      return;
    }

    const vocab = unit.vocabulary;
    const pool = shuffle(vocab).slice(0, QUESTION_COUNT);

    const qs: Question[] = pool.map((v, idx) => {
      const others = vocab.filter((x) => x.meaning !== v.meaning);
      const distractors = shuffle(others).slice(0, 3).map((x) => x.meaning);
      const options = shuffle([v.meaning, ...distractors]);
      return {
        wordIdx: idx,
        question: v.word,
        correct: v.meaning,
        options,
      };
    });

    setQuestions(qs);
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setDone(false);
    setAnswered({});
    setUserAnswers({});
  }, [unit.vocabulary]);

  useEffect(() => { buildQuestions(); }, [buildQuestions]);

  const handleAnswer = (option: string) => {
    if (selected) return;
    setSelected(option);
    const isCorrect = option === questions[currentQ].correct;
    const newAnswered: Record<number, "correct" | "wrong"> = { 
      ...answered, 
      [currentQ]: isCorrect ? "correct" : "wrong" 
    };
    setAnswered(newAnswered);
    setUserAnswers((prev) => ({ ...prev, [currentQ]: option }));

    if (isCorrect) {
      const newStreak = streak + 1;
      setScore((s) => s + (newStreak >= 3 ? 15 : 10));
      setStreak(newStreak);
      setMaxStreak((m) => Math.max(m, newStreak));
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentQ + 1 >= questions.length) {
        // Save quiz attempt
        const attemptQuestions = questions.map((q, idx) => {
          const selectedOpt = idx === currentQ ? option : userAnswers[idx];
          return {
            question: q.question,
            selected: selectedOpt,
            correct: q.correct,
            isCorrect: selectedOpt === q.correct,
            explanation: q.explanation,
          };
        });
        const finalCorrect = attemptQuestions.filter(q => q.isCorrect).length;
        saveAttempt(
          unit.unit_id,
          unit.unit_title,
          "quiz",
          finalCorrect,
          questions.length,
          attemptQuestions
        );
        setDone(true);
      } else {
        setCurrentQ((q) => q + 1);
        setSelected(null);
      }
    }, 1200);
  };

  if (questions.length === 0) return <div className="text-center p-12 text-gray-400 font-bold">Đang tải câu hỏi...</div>;

  const q = questions[currentQ];
  const correctCount = Object.values(answered).filter((v) => v === "correct").length;
  const percentage = Math.round((correctCount / questions.length) * 100);

  const getResultEmoji = () => {
    if (percentage === 100) return { emoji: "🏆", label: "Hoàn hảo!", color: "text-amber-600" };
    if (percentage >= 80) return { emoji: "🌟", label: "Xuất sắc!", color: "text-emerald-600" };
    if (percentage >= 60) return { emoji: "😊", label: "Khá tốt!", color: "text-blue-600" };
    return { emoji: "💪", label: "Cố gắng thêm!", color: "text-rose-600" };
  };

  if (done) {
    const result = getResultEmoji();
    return (
      <div className="max-w-lg mx-auto text-center py-10 animate-bounce-in">
        <p className="text-8xl mb-4 animate-float">{result.emoji}</p>
        <p className={`text-4xl font-black mb-2 ${result.color}`}>{result.label}</p>
        <p className="text-gray-500 font-bold text-lg mb-2">
          Trả lời đúng {correctCount}/{questions.length} câu
        </p>
        <p className="text-gray-400 font-semibold mb-1">⭐ Điểm: {score}</p>
        {maxStreak >= 3 && (
          <p className="text-orange-500 font-bold mb-6">🔥 Chuỗi đúng dài nhất: {maxStreak} câu!</p>
        )}

        {/* Answer review */}
        <div className="bg-gray-50 rounded-3xl p-4 mb-6 text-left max-h-64 overflow-y-auto">
          <p className="font-black text-gray-600 text-sm mb-3">📋 Ôn lại kết quả:</p>
          {questions.map((q, idx) => (
            <div
              key={idx}
              className={`flex flex-col gap-1 py-2 px-3 rounded-xl mb-1 ${
                answered[idx] === "correct" ? "bg-emerald-50" : "bg-rose-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>{answered[idx] === "correct" ? "✅" : "❌"}</span>
                <span className="font-black text-gray-700">{q.question}</span>
                <span className="text-gray-400 mx-1">→</span>
                <span className={`font-bold text-sm ${answered[idx] === "correct" ? "text-emerald-700" : "text-rose-700"}`}>
                  {q.correct}
                </span>
              </div>
              {q.explanation && (
                <p className="text-xs text-gray-500 font-semibold pl-8">
                  💡 {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={buildQuestions}
          className="bg-gradient-to-r from-emerald-400 to-teal-600 text-white font-black px-10 py-4 rounded-3xl text-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-200"
        >
          🎮 Làm lại bộ câu hỏi mới
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header stats */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 bg-white border-2 border-emerald-200 rounded-2xl px-4 py-2 text-center">
          <p className="text-xs text-gray-500 font-bold">Câu hỏi</p>
          <p className="text-xl font-black text-gray-700">{currentQ + 1}/{questions.length}</p>
        </div>
        <div className="flex-1 bg-white border-2 border-amber-200 rounded-2xl px-4 py-2 text-center">
          <p className="text-xs text-gray-500 font-bold">⭐ Điểm</p>
          <p className="text-xl font-black text-amber-600">{score}</p>
        </div>
        {streak >= 2 && (
          <div className="flex-1 bg-orange-100 border-2 border-orange-300 rounded-2xl px-4 py-2 text-center animate-pop">
            <p className="text-xs text-orange-600 font-bold">🔥 Chuỗi</p>
            <p className="text-xl font-black text-orange-600">{streak}</p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-gray-200 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
          style={{ width: `${((currentQ) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question card */}
      <div
        className="rounded-3xl p-8 mb-6 text-center shadow-xl"
        style={{
          background: "linear-gradient(135deg, #10B981 0%, #0891B2 100%)",
          boxShadow: "0 20px 60px rgba(16, 185, 129, 0.3)",
        }}
      >
        <p className="text-emerald-100 font-bold text-sm mb-3">
          {q.explanation ? "✏️ Chọn đáp án đúng để hoàn thành câu:" : "🇬🇧 Từ tiếng Anh này có nghĩa là gì?"}
        </p>
        <p className={`text-white font-black drop-shadow-lg mb-4 ${
          q.question.length > 25 ? "text-2xl md:text-3xl" : "text-4xl md:text-5xl lg:text-6xl"
        }`}>
          {q.question}
        </p>
        {!q.explanation && (
          <p className="text-emerald-200 text-xl font-bold">
            {unit.vocabulary.find((v) => v.word === q.question)?.phonetic}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((option, idx) => {
          let style = "bg-white border-2 border-gray-200 text-gray-700 hover:border-teal-400 hover:shadow-md hover:scale-[1.02] cursor-pointer";
          if (selected) {
            if (option === q.correct) {
              style = "bg-emerald-100 border-2 border-emerald-500 text-emerald-800 scale-[1.02] shadow-md";
            } else if (option === selected && option !== q.correct) {
              style = "bg-rose-100 border-2 border-rose-500 text-rose-700 animate-shake";
            } else {
              style = "bg-gray-50 border-2 border-gray-100 text-gray-400 cursor-not-allowed";
            }
          }
          const labels = ["A", "B", "C", "D"];
          return (
            <button
              key={option}
              onClick={() => handleAnswer(option)}
              className={`px-4 py-4 rounded-2xl font-bold text-left flex items-center gap-3 transition-all duration-150 ${style}`}
            >
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${
                  selected && option === q.correct
                    ? "bg-emerald-500 text-white"
                    : selected && option === selected && option !== q.correct
                    ? "bg-rose-500 text-white"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {labels[idx]}
              </span>
              <span className="text-base">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
