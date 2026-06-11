"use client";

import { useState } from "react";
import { Unit } from "@/data/units";
import FlashcardTab from "./tabs/FlashcardTab";
import MatchingTab from "./tabs/MatchingTab";
import QuizTab from "./tabs/QuizTab";
import ListeningTab from "./tabs/ListeningTab";
import DialogueTab from "./tabs/DialogueTab";
import TestTab from "./tabs/TestTab";

interface UnitContentProps {
  unit: Unit;
}

const TABS = [
  { id: "flashcard", label: "Flashcard", icon: "🃏", color: "from-rose-400 to-pink-600", lightBg: "bg-rose-50", textColor: "text-rose-600", borderColor: "border-rose-300" },
  { id: "matching",  label: "Nối Từ",   icon: "🔗", color: "from-amber-400 to-orange-500", lightBg: "bg-amber-50", textColor: "text-amber-600", borderColor: "border-amber-300" },
  { id: "quiz",      label: "Trắc Nghiệm", icon: "🧩", color: "from-emerald-400 to-teal-600", lightBg: "bg-emerald-50", textColor: "text-emerald-600", borderColor: "border-emerald-300" },
  { id: "listening", label: "Luyện Nghe", icon: "🎧", color: "from-sky-400 to-blue-600", lightBg: "bg-sky-50", textColor: "text-sky-600", borderColor: "border-sky-300" },
  { id: "dialogue",  label: "Luyện Câu",  icon: "🔤", color: "from-violet-400 to-purple-600", lightBg: "bg-violet-50", textColor: "text-violet-600", borderColor: "border-violet-300" },
  { id: "test",      label: "Bài kiểm tra ôn tập", icon: "📝", color: "from-indigo-400 to-blue-600", lightBg: "bg-indigo-50", textColor: "text-indigo-600", borderColor: "border-indigo-300" },
];

export default function UnitContent({ unit }: UnitContentProps) {
  const [activeTab, setActiveTab] = useState("flashcard");

  const visibleTabs = unit.type === "revision"
    ? TABS.filter((t) => t.id !== "listening")
    : TABS.filter((t) => t.id !== "test");

  // Fallback to first tab if the active one is hidden
  const activeTabId = visibleTabs.some((t) => t.id === activeTab) ? activeTab : visibleTabs[0].id;
  const activeTabMeta = TABS.find((t) => t.id === activeTabId)!;

  const isRevision = unit.type === "revision";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-30 px-6 py-4"
        style={{
          background: isRevision 
            ? "linear-gradient(135deg, #EC4899 0%, #D946EF 60%, #8B5CF6 100%)" 
            : "linear-gradient(135deg, #7C3AED 0%, #4F46E5 60%, #2563EB 100%)",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-purple-200 text-xs font-bold uppercase tracking-widest">
              {isRevision ? "🏁 Ôn tập tổng hợp" : `📖 Unit ${unit.unit_id}`}
            </span>
            <h1 className="text-white font-black text-2xl md:text-3xl leading-tight">
              {unit.unit_title}
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">
              📝 {unit.vocabulary.length} từ
            </span>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
          {visibleTabs.map((tab) => {
            const isActive = activeTabId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm whitespace-nowrap
                  transition-all duration-200 flex-shrink-0
                  ${isActive
                    ? `bg-white text-purple-700 shadow-lg shadow-purple-900/30 scale-105`
                    : "bg-white/20 text-white hover:bg-white/30 hover:scale-105"
                  }
                `}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Tab Content */}
      <div className="flex-1 p-4 md:p-6 tab-content-enter" key={activeTabId}>
        {activeTabId === "flashcard" && <FlashcardTab unit={unit} />}
        {activeTabId === "matching"  && <MatchingTab  unit={unit} />}
        {activeTabId === "quiz"      && <QuizTab      unit={unit} />}
        {activeTabId === "listening" && <ListeningTab unit={unit} />}
        {activeTabId === "dialogue"  && <DialogueTab  unit={unit} />}
        {activeTabId === "test"      && <TestTab      unit={unit} />}
      </div>
    </div>
  );
}
