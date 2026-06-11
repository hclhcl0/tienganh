"use client";

import { useState, useEffect, useCallback } from "react";
import { Unit } from "@/data/units";

interface MatchingTabProps {
  unit: Unit;
}

interface MatchItem {
  id: number;
  text: string;
  type: "word" | "meaning";
  wordIdx: number;
}

const PAIR_COUNT = 6;

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function MatchingTab({ unit }: MatchingTabProps) {
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [selected, setSelected] = useState<{ side: "left" | "right"; id: number } | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongPair, setWrongPair] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  const speakWord = (word: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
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

  const initGame = useCallback(() => {
    const pool = shuffle(unit.vocabulary).slice(0, PAIR_COUNT);
    const words: MatchItem[] = pool.map((v, i) => ({ id: i, text: v.word, type: "word", wordIdx: i }));
    const meanings: MatchItem[] = pool.map((v, i) => ({ id: i + PAIR_COUNT, text: v.meaning, type: "meaning", wordIdx: i }));
    setLeftItems(shuffle(words));
    setRightItems(shuffle(meanings));
    setSelected(null);
    setMatched(new Set());
    setWrongPair([]);
    setScore(0);
    setMistakes(0);
    setGameWon(false);
  }, [unit.vocabulary]);

  useEffect(() => { initGame(); }, [initGame]);

  const handleSelect = (side: "left" | "right", item: MatchItem) => {
    if (matched.has(item.wordIdx)) return;
    if (wrongPair.length > 0) return;

    if (!selected) {
      setSelected({ side, id: item.id });
      return;
    }

    // Same side – just switch selection
    if (selected.side === side) {
      setSelected({ side, id: item.id });
      return;
    }

    // Cross-side match attempt
    const allItems = [...leftItems, ...rightItems];
    const selItem = allItems.find((x) => x.id === selected.id)!;
    const isMatch = selItem.wordIdx === item.wordIdx;

    if (isMatch) {
      const next = new Set(matched).add(item.wordIdx);
      setMatched(next);
      setScore((s) => s + 10);
      setSelected(null);

      // Speak the matched English word
      const englishWord = leftItems.find(x => x.wordIdx === item.wordIdx)?.text;
      if (englishWord) {
        speakWord(englishWord);
      }

      if (next.size === PAIR_COUNT) setGameWon(true);
    } else {
      setMistakes((m) => m + 1);
      setWrongPair([selected.id, item.id]);
      setTimeout(() => {
        setWrongPair([]);
        setSelected(null);
      }, 700);
    }
  };

  const getItemState = (item: MatchItem) => {
    if (matched.has(item.wordIdx)) return "matched";
    if (wrongPair.includes(item.id)) return "wrong";
    if (selected?.id === item.id) return "selected";
    return "idle";
  };

  const stateStyles: Record<string, string> = {
    idle: "bg-white border-2 border-gray-200 text-gray-700 hover:border-amber-400 hover:shadow-md hover:scale-[1.02] cursor-pointer",
    selected: "bg-amber-100 border-2 border-amber-500 text-amber-800 scale-[1.02] shadow-md shadow-amber-200",
    matched: "bg-emerald-100 border-2 border-emerald-400 text-emerald-700 opacity-70 cursor-default",
    wrong: "bg-rose-100 border-2 border-rose-500 text-rose-700 animate-shake",
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Score bar */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 bg-white rounded-2xl border-2 border-emerald-200 px-5 py-3 flex items-center gap-2">
          <span className="text-2xl">⭐</span>
          <div>
            <p className="text-xs text-gray-500 font-bold">Điểm số</p>
            <p className="text-2xl font-black text-emerald-600">{score}</p>
          </div>
        </div>
        <div className="flex-1 bg-white rounded-2xl border-2 border-rose-200 px-5 py-3 flex items-center gap-2">
          <span className="text-2xl">💔</span>
          <div>
            <p className="text-xs text-gray-500 font-bold">Sai</p>
            <p className="text-2xl font-black text-rose-500">{mistakes}</p>
          </div>
        </div>
        <button
          onClick={initGame}
          className="bg-amber-100 border-2 border-amber-300 text-amber-700 font-black px-5 py-3 rounded-2xl hover:bg-amber-200 active:scale-95 transition-all"
        >
          🔄 Chơi lại
        </button>
      </div>

      {/* Win screen */}
      {gameWon ? (
        <div className="text-center py-16 animate-bounce-in">
          <p className="text-7xl mb-4 animate-float">🏆</p>
          <p className="text-4xl font-black text-amber-600 mb-2">Xuất sắc!</p>
          <p className="text-gray-500 font-bold mb-6">
            Bạn đã nối đúng tất cả {PAIR_COUNT} cặp từ! {mistakes === 0 ? "Không sai lần nào! 🎉" : `Sai ${mistakes} lần.`}
          </p>
          <button
            onClick={initGame}
            className="bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black px-10 py-4 rounded-3xl text-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-orange-200"
          >
            🎮 Chơi ván mới
          </button>
        </div>
      ) : (
        <>
          <div className="text-center mb-4">
            <p className="text-gray-500 font-bold text-sm">
              🔗 Nhấn vào một từ tiếng Anh rồi nhấn vào nghĩa tiếng Việt tương ứng
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Đã nối: {matched.size}/{PAIR_COUNT}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Left – English words */}
            <div className="flex flex-col gap-3">
              <p className="text-center font-black text-gray-500 text-sm uppercase tracking-wide">🇬🇧 Tiếng Anh</p>
              {leftItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect("left", item)}
                  className={`px-4 py-4 rounded-2xl font-black text-lg text-center transition-all duration-150 ${stateStyles[getItemState(item)]}`}
                >
                  {matched.has(item.wordIdx) ? "✅ " : ""}{item.text}
                </button>
              ))}
            </div>

            {/* Right – Vietnamese meanings */}
            <div className="flex flex-col gap-3">
              <p className="text-center font-black text-gray-500 text-sm uppercase tracking-wide">🇻🇳 Tiếng Việt</p>
              {rightItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect("right", item)}
                  className={`px-4 py-4 rounded-2xl font-bold text-base text-center transition-all duration-150 ${stateStyles[getItemState(item)]}`}
                >
                  {matched.has(item.wordIdx) ? "✅ " : ""}{item.text}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
