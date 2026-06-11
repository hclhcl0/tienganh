"use client";

import { useState, useEffect } from "react";
import {
  TestAttempt,
  getAllAttempts,
  clearSessionAttempts,
} from "@/data/progress";

interface ParentDashboardProps {
  onBack: () => void;
}

export default function ParentDashboard({ onBack }: ParentDashboardProps) {
  // Parental Gate Lock State
  const [locked, setLocked] = useState(true);
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [gateAnswer, setGateAnswer] = useState("");
  const [gateError, setGateError] = useState(false);

  // Dashboard state
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);

  // Modal view for attempt detail
  const [selectedAttempt, setSelectedAttempt] = useState<TestAttempt | null>(null);

  // 1. Generate Gate Question on Mount
  useEffect(() => {
    setNum1(Math.floor(Math.random() * 10) + 5); // 5-14
    setNum2(Math.floor(Math.random() * 10) + 5); // 5-14
  }, []);

  // 2. Load attempts when unlocked
  const loadData = () => {
    const list = getAllAttempts();
    setAttempts(list.sort((a, b) => b.timestamp - a.timestamp));
  };

  useEffect(() => {
    if (!locked) {
      loadData();
    }
  }, [locked]);

  // Verify parental lock
  const handleVerifyGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(gateAnswer) === num1 + num2) {
      setLocked(false);
      setGateError(false);
    } else {
      setGateError(true);
      setGateAnswer("");
    }
  };

  // Clear all attempts
  const handleClearAttempts = () => {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ nhật ký làm bài trong phiên này không?")) {
      clearSessionAttempts();
      loadData();
    }
  };

  // Lock screen
  if (locked) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white border-2 border-purple-200 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
          <span className="text-6xl block mb-4 animate-bounce">🔒</span>
          <h2 className="text-2xl font-black text-purple-700 mb-2">Góc Phụ Huynh</h2>
          <p className="text-gray-500 font-semibold text-sm mb-6 leading-relaxed">
            Để bảo vệ tiến trình học tập của bé, ba mẹ vui lòng hoàn thành phép tính dưới đây để mở khóa:
          </p>

          <form onSubmit={handleVerifyGate} className="flex flex-col gap-4">
            <div className="bg-purple-50 rounded-2xl p-4 border-2 border-purple-100 flex items-center justify-center gap-3">
              <span className="text-3xl font-black text-purple-800">{num1}</span>
              <span className="text-2xl font-bold text-purple-400">+</span>
              <span className="text-3xl font-black text-purple-800">{num2}</span>
              <span className="text-2xl font-bold text-purple-400">=</span>
              <input
                type="number"
                required
                value={gateAnswer}
                onChange={(e) => setGateAnswer(e.target.value)}
                placeholder="?"
                className="w-20 text-center bg-white border-2 border-purple-300 rounded-xl px-2 py-1.5 text-2xl font-black text-purple-800 focus:outline-none focus:border-purple-500"
                autoFocus
              />
            </div>

            {gateError && (
              <p className="text-xs text-rose-500 font-bold animate-shake">
                ❌ Phép tính chưa đúng, ba mẹ hãy thử lại nhé!
              </p>
            )}

            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 py-3 bg-gray-100 border border-gray-200 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-base transition-all active:scale-95 cursor-pointer"
              >
                ◀ Quay lại
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:scale-[1.02] active:scale-95 text-white rounded-2xl font-black text-base shadow-md cursor-pointer"
              >
                Mở khóa 🔓
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 py-6 px-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">⚙️</span>
          <div>
            <h2 className="text-xl md:text-2xl font-black">Góc Quản Lý Của Phụ Huynh</h2>
            <p className="text-purple-100 text-xs md:text-sm font-semibold mt-1">
              Theo dõi chi tiết điểm số, kết quả bài làm trắc nghiệm và ôn tập trong phiên hiện tại.
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="bg-white/20 hover:bg-white/30 text-white font-black px-5 py-2.5 rounded-2xl text-sm transition-all active:scale-95 border border-white/10 cursor-pointer"
        >
          ◀ Trở lại học bài
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {/* Attempts History Logs */}
        <div className="bg-white rounded-3xl border-2 border-purple-100 shadow-lg p-6 min-h-[500px]">
          <div className="flex items-center justify-between mb-4 border-b border-purple-55 pb-3">
            <h3 className="text-lg font-black text-purple-700 flex items-center gap-2">
              📊 Nhật ký học tập & Làm bài
            </h3>
            {attempts.length > 0 && (
              <button
                onClick={handleClearAttempts}
                className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black px-4 py-2 rounded-xl text-xs transition-all active:scale-95 border border-rose-100 cursor-pointer"
              >
                Dọn sạch nhật ký 🗑️
              </button>
            )}
          </div>

          {/* History Table / Cards */}
          <div className="flex flex-col gap-3 max-h-[550px] overflow-y-auto pr-1">
            {attempts.map((attempt) => {
              const isPass = attempt.percentage >= 80;
              return (
                <div
                  key={attempt.id}
                  className="p-4 rounded-2xl border-2 border-gray-100 hover:border-purple-200 bg-gray-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl mt-0.5">
                      {attempt.type === "exam" ? "📝" : "🧩"}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-gray-800 text-sm leading-tight">
                          {attempt.unitTitle}
                        </span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${
                          attempt.type === "exam" 
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                        }`}>
                          {attempt.type === "exam" ? "Thi Ôn Tập" : "Trắc Nghiệm"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 font-semibold">
                        Làm lúc: {new Date(attempt.timestamp).toLocaleString("vi-VN")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between md:justify-end">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-500 font-bold">Số câu đúng</p>
                      <p className={`text-base font-black ${isPass ? "text-emerald-600" : "text-rose-500"}`}>
                        {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                      </p>
                    </div>
                    
                    <button
                      onClick={() => setSelectedAttempt(attempt)}
                      className="bg-white border-2 border-purple-200 text-purple-700 font-black px-4 py-2 rounded-xl text-xs hover:bg-purple-50 active:scale-95 transition-all cursor-pointer"
                    >
                      Xem chi tiết 🔍
                    </button>
                  </div>
                </div>
              );
            })}

            {attempts.length === 0 ? (
              <div className="text-center py-16 text-gray-400 font-bold text-sm">
                📚 Chưa có bài làm nào trong phiên học này. Hãy hoàn thành các bài trắc nghiệm (Quiz) hoặc bài kiểm tra ôn tập (Test)!
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Attempt Details Modal Overlay */}
      {selectedAttempt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border-2 border-purple-100 animate-scale-up">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-5 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black bg-white/20 text-white border border-white/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {selectedAttempt.type === "exam" ? "Chi tiết Bài Thi Ôn Tập" : "Chi tiết Bài Trắc Nghiệm"}
                </span>
                <h3 className="text-lg font-black mt-1 leading-tight">{selectedAttempt.unitTitle}</h3>
              </div>
              <button
                onClick={() => setSelectedAttempt(null)}
                className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/25 text-white font-black text-lg flex items-center justify-center transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Summary score info */}
            <div className="bg-purple-50 p-4 border-b border-purple-100 flex items-center justify-around gap-4 text-center">
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Số câu đúng</p>
                <p className="text-2xl font-black text-purple-700">{selectedAttempt.score} / {selectedAttempt.totalQuestions}</p>
              </div>
              <div className="w-px h-10 bg-purple-200" />
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Đạt tỷ lệ</p>
                <p className="text-2xl font-black text-purple-700">{selectedAttempt.percentage}%</p>
              </div>
              <div className="w-px h-10 bg-purple-200" />
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Kết quả</p>
                <p className={`text-lg font-black ${selectedAttempt.percentage >= 80 ? "text-emerald-600" : "text-rose-500"}`}>
                  {selectedAttempt.percentage >= 80 ? "✅ ĐẠT YÊU CẦU" : "❌ CHƯA ĐẠT"}
                </p>
              </div>
            </div>

            {/* Questions detail review */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-gray-50/50">
              <p className="text-xs text-gray-400 font-black uppercase tracking-wide">📋 Đánh giá chi tiết từng câu:</p>
              {selectedAttempt.questions.map((q, idx) => {
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border-2 bg-white ${
                      q.isCorrect ? "border-emerald-100" : "border-rose-100"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 mb-2">
                      <span className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        q.isCorrect ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                      }`}>
                        {idx + 1}
                      </span>
                      <p className="font-black text-gray-800 text-base leading-snug">{q.question}</p>
                    </div>

                    <div className="pl-8 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-400 font-bold">Bé chọn:</span>
                        <span className={`font-black ${q.isCorrect ? "text-emerald-700" : "text-rose-600"}`}>
                          {q.selected || "(Bỏ trống)"}
                        </span>
                        <span>{q.isCorrect ? "✅" : "❌"}</span>
                      </div>
                      {!q.isCorrect && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400 font-bold">Đáp án đúng:</span>
                          <span className="font-black text-emerald-700">{q.correct}</span>
                        </div>
                      )}
                      
                      {q.explanation && (
                        <div className={`mt-2 p-3 rounded-xl text-xs font-semibold leading-relaxed border flex gap-1.5 items-start ${
                          q.isCorrect 
                            ? "bg-emerald-50/40 border-emerald-100/60 text-emerald-800" 
                            : "bg-rose-50/40 border-rose-100/60 text-rose-800"
                        }`}>
                          <span className="text-base leading-none">💡</span>
                          <div>
                            <p className="font-black text-xs mb-0.5">Lời giải:</p>
                            <p>{q.explanation}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 border-t border-gray-100 p-4 text-right">
              <button
                onClick={() => setSelectedAttempt(null)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-black px-6 py-2.5 rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
