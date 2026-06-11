"use client";

import { useState } from "react";
import { Unit } from "@/data/units";
import { saveAttempt } from "@/data/progress";

interface TestTabProps {
  unit: Unit;
}

export default function TestTab({ unit }: TestTabProps) {
  const questions = unit.quiz_questions || [];
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  if (questions.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-3xl border-2 border-dashed border-gray-200">
        <p className="text-gray-400 font-bold text-lg">Không có dữ liệu bài kiểm tra.</p>
      </div>
    );
  }

  const handleSelect = (questionId: number, option: string) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const unansweredCount = questions.length - Object.keys(answers).length;

  const handleSubmit = () => {
    if (submitted) return;
    
    // Calculate score
    let correctCount = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct) {
        correctCount++;
      }
    });

    setScore(correctCount);
    
    // Save exam attempt
    const attemptQuestions = questions.map((q) => ({
      question: q.question,
      selected: answers[q.id] || "",
      correct: q.correct,
      isCorrect: answers[q.id] === q.correct,
      explanation: q.explanation,
    }));
    
    saveAttempt(
      unit.unit_id,
      unit.unit_title,
      "exam",
      correctCount,
      questions.length,
      attemptQuestions
    );

    setSubmitted(true);
    
    // Scroll back to top of the test card smoothly
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const percentage = Math.round((score / questions.length) * 100);

  const getResultFeedback = () => {
    if (percentage === 100) return { emoji: "👑", title: "Tuyệt đỉnh!", color: "text-amber-500", bg: "bg-amber-50 border-amber-200" };
    if (percentage >= 80) return { emoji: "🌟", title: "Xuất sắc!", color: "text-emerald-500", bg: "bg-emerald-50 border-emerald-200" };
    if (percentage >= 60) return { emoji: "🎉", title: "Làm tốt lắm!", color: "text-blue-500", bg: "bg-blue-50 border-blue-200" };
    return { emoji: "💪", title: "Cố gắng lên nhé!", color: "text-rose-500", bg: "bg-rose-50 border-rose-200" };
  };

  const feedback = getResultFeedback();

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      {/* Title */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📝</span>
          <div>
            <h2 className="text-xl md:text-2xl font-black">{unit.unit_title}</h2>
            <p className="text-indigo-100 text-xs md:text-sm font-bold mt-1">
              Bài kiểm tra ôn tập chính thức lấy trực tiếp từ giáo trình. Hãy trả lời tất cả các câu hỏi rồi nộp bài nhé!
            </p>
          </div>
        </div>
      </div>

      {/* Score Summary Box (Only shown after submit) */}
      {submitted && (
        <div className={`rounded-3xl border-2 p-6 md:p-8 text-center animate-bounce-in shadow-xl ${feedback.bg}`}>
          <span className="text-7xl md:text-8xl block mb-3 animate-float">{feedback.emoji}</span>
          <h3 className={`text-3xl md:text-4xl font-black mb-2 ${feedback.color}`}>{feedback.title}</h3>
          <p className="text-gray-600 font-bold text-lg md:text-xl mb-4">
            Bạn đạt được <span className="font-black text-2xl">{score}</span> / <span className="font-black text-2xl">{questions.length}</span> câu đúng! ({percentage}%)
          </p>
          
          {/* Progress bar */}
          <div className="w-full max-w-md mx-auto h-4 bg-gray-200 rounded-full overflow-hidden mb-6 border-2 border-white shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full transition-all duration-1000"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <button
            onClick={handleReset}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-black px-8 py-3.5 rounded-2xl text-lg transition-all shadow-md active:scale-95"
          >
            🔄 Làm lại bài kiểm tra
          </button>
        </div>
      )}

      {/* Exam Sheet */}
      <div className="bg-white rounded-3xl border-2 border-indigo-100 shadow-xl p-6 md:p-8 flex flex-col gap-8">
        {questions.map((q, idx) => {
          const selectedOption = answers[q.id];
          const isCorrect = selectedOption === q.correct;

          return (
            <div 
              key={q.id} 
              className={`p-5 rounded-2xl border-2 transition-all flex flex-col gap-4 ${
                submitted 
                  ? isCorrect 
                    ? "border-emerald-200 bg-emerald-50/20" 
                    : "border-rose-200 bg-rose-50/20"
                  : "border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/10"
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start gap-3">
                <span className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  submitted
                    ? isCorrect
                      ? "bg-emerald-500 text-white"
                      : "bg-rose-500 text-white"
                    : "bg-indigo-100 text-indigo-700"
                }`}>
                  {idx + 1}
                </span>
                <p className="text-lg font-black text-gray-800 pt-0.5 leading-snug">
                  {q.question}
                </p>
              </div>

              {/* Illustration Image */}
              {q.image && (
                <div className="pl-11">
                  <div className="inline-block bg-indigo-50/50 rounded-2xl p-2.5 border border-indigo-100/60 shadow-sm">
                    <img
                      src={q.image.startsWith("http") ? q.image : `https://img.icons8.com/color/144/${q.image}.png`}
                      alt="Question illustration"
                      className="w-24 h-24 object-contain animate-float"
                    />
                  </div>
                </div>
              )}

              {/* Options list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11">
                {q.options.map((option) => {
                  const isOptionSelected = selectedOption === option;
                  const isOptionCorrect = option === q.correct;
                  
                  let optionStyle = "border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-gray-700";
                  let badgeStyle = "bg-gray-100 text-gray-500";

                  if (isOptionSelected) {
                    if (submitted) {
                      if (isCorrect) {
                        optionStyle = "border-emerald-500 bg-emerald-100 text-emerald-900";
                        badgeStyle = "bg-emerald-500 text-white";
                      } else {
                        optionStyle = "border-rose-500 bg-rose-100 text-rose-900";
                        badgeStyle = "bg-rose-500 text-white";
                      }
                    } else {
                      optionStyle = "border-indigo-500 bg-indigo-50 text-indigo-900 shadow-md scale-[1.01]";
                      badgeStyle = "bg-indigo-600 text-white";
                    }
                  } else if (submitted && isOptionCorrect) {
                    // Highlight correct option if user chose wrong
                    optionStyle = "border-emerald-400 bg-emerald-50 text-emerald-800";
                    badgeStyle = "bg-emerald-500 text-white";
                  } else if (submitted) {
                    optionStyle = "border-gray-100 bg-gray-50/50 text-gray-400 cursor-not-allowed";
                    badgeStyle = "bg-gray-200 text-gray-400";
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, option)}
                      className={`w-full px-4 py-3.5 rounded-xl border-2 font-bold text-left flex items-center gap-3 transition-all ${optionStyle}`}
                    >
                      <span className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center flex-shrink-0 ${badgeStyle}`}>
                        {submitted && isOptionSelected ? (isCorrect ? "✓" : "✗") : isOptionCorrect && submitted ? "✓" : ""}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Unanswered Warn (submitted only) */}
              {submitted && !selectedOption && (
                <p className="text-xs text-rose-600 font-bold pl-11">⚠️ Bạn chưa trả lời câu này!</p>
              )}

              {/* Explanation (submitted only) */}
              {submitted && q.explanation && (
                <div className="pl-11 mt-1">
                  <div className={`p-4 rounded-xl text-xs font-semibold leading-relaxed border flex gap-2 items-start ${
                    isCorrect 
                      ? "bg-emerald-50/50 border-emerald-100 text-emerald-800" 
                      : "bg-rose-50/50 border-rose-100 text-rose-800"
                  }`}>
                    <span className="text-base mt-0.5 flex-shrink-0">💡</span>
                    <div>
                      <p className="font-black text-sm mb-1">{isCorrect ? "Lý giải:" : "Bài học ôn tập:"}</p>
                      <p>{q.explanation}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Submit Actions */}
        {!submitted && (
          <div className="pt-4 border-t-2 border-indigo-50/60 flex flex-col gap-3 items-center">
            {unansweredCount > 0 && (
              <p className="text-sm text-amber-600 font-bold animate-pulse">
                ⚠️ Bạn còn {unansweredCount} câu hỏi chưa hoàn thành.
              </p>
            )}
            <button
              onClick={handleSubmit}
              disabled={unansweredCount > 0}
              className={`w-full max-w-md py-4 rounded-2xl font-black text-lg text-white transition-all shadow-lg text-center ${
                unansweredCount === 0
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 hover:scale-[1.02] active:scale-95 cursor-pointer shadow-indigo-100"
                  : "bg-gray-300 shadow-none cursor-not-allowed"
              }`}
            >
              Nộp bài kiểm tra 📝
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
