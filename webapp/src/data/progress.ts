"use client";

export interface AttemptQuestion {
  question: string;
  selected: string;
  correct: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface TestAttempt {
  id: string;
  unitId: number;
  unitTitle: string;
  timestamp: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  type: "quiz" | "exam";
  questions: AttemptQuestion[];
}

const KEYS = {
  ATTEMPTS: "roundup2_session_attempts",
};

// Safe sessionStorage access wrapper for SSR/Next.js
function safeGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(key);
}

function safeSet(key: string, value: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(key, value);
}

// ─────────────────────────────────────────────────────────────
// ATTEMPTS API (SESSION STORAGE BASED)
// ─────────────────────────────────────────────────────────────
export function getAllAttempts(): TestAttempt[] {
  const data = safeGet(KEYS.ATTEMPTS);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function saveAttempt(
  unitId: number,
  unitTitle: string,
  type: "quiz" | "exam",
  score: number,
  totalQuestions: number,
  questions: AttemptQuestion[]
): TestAttempt {
  const attempts = getAllAttempts();
  const percentage = Math.round((score / totalQuestions) * 100);
  
  const newAttempt: TestAttempt = {
    id: Date.now().toString() + "_" + Math.random().toString(36).substr(2, 5),
    unitId,
    unitTitle,
    timestamp: Date.now(),
    score,
    totalQuestions,
    percentage,
    type,
    questions,
  };
  
  attempts.push(newAttempt);
  safeSet(KEYS.ATTEMPTS, JSON.stringify(attempts));

  return newAttempt;
}

export function clearSessionAttempts(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(KEYS.ATTEMPTS);
  }
}
