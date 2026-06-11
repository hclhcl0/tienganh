"use client";

import { useState, useCallback } from "react";
import { Unit, getVocabImage } from "@/data/units";

interface FlashcardTabProps {
  unit: Unit;
}

export default function FlashcardTab({ unit }: FlashcardTabProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [stars, setStars] = useState<{ id: number; x: number; y: number; emoji: string }[]>([]);
  const [knownWords, setKnownWords] = useState<Set<number>>(new Set());

  const vocab = unit.vocabulary;
  const current = vocab[currentIndex];
  const progress = Math.round(((currentIndex) / vocab.length) * 100);

  const goNext = useCallback(() => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((i) => (i + 1) % vocab.length);
    }, 150);
  }, [vocab.length]);

  const goPrev = useCallback(() => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((i) => (i - 1 + vocab.length) % vocab.length);
    }, 150);
  }, [vocab.length]);

  const speakWord = (word: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    
    // Clean word: remove slashes or extra punctuation
    const cleanWord = word.replace(/\//g, " ").trim();
    
    const utter = new SpeechSynthesisUtterance(cleanWord);
    utter.lang = "en-US";
    utter.rate = 0.75;
    utter.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    const eng = voices.find(v => v.lang.startsWith("en") && /female|zira|samantha|karen/i.test(v.name))
      || voices.find(v => v.lang.startsWith("en"));
    if (eng) utter.voice = eng;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    if (!isFlipped) {
      // Spawn stars
      const newStars = Array.from({ length: 5 }, (_, i) => ({
        id: Date.now() + i,
        x: 30 + Math.random() * 40,
        y: 20 + Math.random() * 60,
        emoji: ["⭐", "✨", "🌟", "💫"][Math.floor(Math.random() * 4)],
      }));
      setStars(newStars);
      setTimeout(() => setStars([]), 1200);
    }
  };

  const markKnown = () => {
    speakWord(current.word);
    setKnownWords((prev) => new Set(prev).add(currentIndex));
    goNext();
  };

  const markUnknown = () => {
    speakWord(current.word);
    setKnownWords((prev) => {
      const next = new Set(prev);
      next.delete(currentIndex);
      return next;
    });
    goNext();
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
      {/* Progress */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-gray-500">
            Từ {currentIndex + 1} / {vocab.length}
          </span>
          <span className="text-sm font-bold text-emerald-600">
            ✅ Đã nhớ: {knownWords.size} từ
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / vocab.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div
        className="flashcard-scene w-full"
        style={{ height: "320px" }}
        onClick={handleFlip}
      >
        <div className={`flashcard-card ${isFlipped ? "is-flipped" : ""} relative`}>
          {/* Stars overlay */}
          {stars.map((star) => (
            <span
              key={star.id}
              className="confetti-star"
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
            >
              {star.emoji}
            </span>
          ))}

          {/* Front face */}
          <div
            className="flashcard-front cursor-pointer select-none flex flex-col items-center justify-center py-6 px-4"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 60%, #2563EB 100%)",
              boxShadow: "0 20px 60px rgba(124, 58, 237, 0.4)",
            }}
          >
            <p className="text-white/60 text-xs font-bold mb-4 uppercase tracking-widest">👆 Nhấn để lật thẻ</p>
            <p className="text-white font-black text-6xl md:text-7xl drop-shadow-lg text-center leading-none">
              {current.word}
            </p>
            <p className="text-purple-200 text-xl font-bold mt-4">{current.phonetic}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speakWord(current.word);
              }}
              className="mt-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl px-4 py-1.5 text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 border border-white/10"
              title="Phát âm"
            >
              🔊 Nghe phát âm
            </button>
          </div>

          {/* Back face */}
          <div
            className="flashcard-back cursor-pointer select-none flex flex-col items-center justify-center py-6 px-4"
            style={{
              background: "linear-gradient(135deg, #F59E0B 0%, #EF4444 60%, #EC4899 100%)",
              boxShadow: "0 20px 60px rgba(239, 68, 68, 0.4)",
            }}
          >
            <p className="text-yellow-100/70 text-xs font-bold mb-2 uppercase tracking-widest">🇻🇳 Nghĩa tiếng Việt</p>
            {/* Cartoon illustration */}
            <div className="w-24 h-24 bg-white/10 rounded-2xl p-2 mb-3 flex items-center justify-center border border-white/20 backdrop-blur-sm hover:scale-105 transition-all duration-300">
              <img 
                src={current.image || getVocabImage(current.word)} 
                alt={current.word}
                className="w-20 h-20 object-contain animate-float"
              />
            </div>
            <p className="text-white font-black text-3xl md:text-4xl text-center px-6 drop-shadow">
              {current.meaning}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="bg-white/20 rounded-2xl px-4 py-1.5">
                <p className="text-white/90 text-sm font-bold">
                  🗣️ {current.pronunciation_guide}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakWord(current.word);
                }}
                className="bg-white/25 hover:bg-white/35 text-white rounded-2xl p-2 text-sm flex items-center justify-center transition-all active:scale-90 border border-white/10"
                title="Nghe phát âm"
              >
                🔊
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 w-full">
        <button
          onClick={markUnknown}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-rose-100 text-rose-600 font-black text-lg hover:bg-rose-200 active:scale-95 transition-all duration-150 border-2 border-rose-200"
        >
          😅 Chưa nhớ
        </button>
        <button
          onClick={markKnown}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-lg hover:bg-emerald-200 active:scale-95 transition-all duration-150 border-2 border-emerald-200"
        >
          🎉 Đã nhớ!
        </button>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={goPrev}
          className="w-14 h-14 rounded-2xl bg-white border-2 border-gray-200 text-gray-600 text-2xl font-black hover:border-violet-400 hover:text-violet-600 hover:scale-110 active:scale-95 transition-all duration-150 shadow-md"
        >
          ‹
        </button>

        {/* Dot indicators - show max 10 dots */}
        <div className="flex gap-1.5">
          {vocab.slice(
            Math.max(0, currentIndex - 4),
            Math.min(vocab.length, currentIndex + 5)
          ).map((_, i) => {
            const realIdx = Math.max(0, currentIndex - 4) + i;
            return (
              <button
                key={realIdx}
                onClick={() => { setIsFlipped(false); setCurrentIndex(realIdx); }}
                className={`transition-all duration-200 rounded-full ${
                  realIdx === currentIndex
                    ? "w-6 h-3 bg-violet-600"
                    : knownWords.has(realIdx)
                    ? "w-3 h-3 bg-emerald-400"
                    : "w-3 h-3 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            );
          })}
        </div>

        <button
          onClick={goNext}
          className="w-14 h-14 rounded-2xl bg-white border-2 border-gray-200 text-gray-600 text-2xl font-black hover:border-violet-400 hover:text-violet-600 hover:scale-110 active:scale-95 transition-all duration-150 shadow-md"
        >
          ›
        </button>
      </div>

      {/* Mini word list */}
      <div className="w-full bg-white rounded-3xl border-2 border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
          <p className="font-black text-gray-600 text-sm">📋 Tất cả từ vựng ({vocab.length} từ)</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-4 max-h-64 overflow-y-auto">
          {vocab.map((v, idx) => (
            <button
              key={idx}
              onClick={() => { setIsFlipped(false); setCurrentIndex(idx); }}
              className={`text-left px-3 py-2 rounded-xl transition-all duration-150 ${
                idx === currentIndex
                  ? "bg-violet-100 border-2 border-violet-400"
                  : knownWords.has(idx)
                  ? "bg-emerald-50 border-2 border-emerald-200"
                  : "bg-gray-50 border-2 border-transparent hover:border-gray-300"
              }`}
            >
              <span className={`font-black text-sm ${idx === currentIndex ? "text-violet-700" : knownWords.has(idx) ? "text-emerald-700" : "text-gray-700"}`}>
                {knownWords.has(idx) ? "✅ " : ""}{v.word}
              </span>
              <p className="text-xs text-gray-400 font-semibold truncate">{v.meaning}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
