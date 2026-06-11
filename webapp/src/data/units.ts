export interface VocabWord {
  word: string;
  meaning: string;
  phonetic: string;
  pronunciation_guide: string;
  audio_track?: number; // Track number from audio files
  image?: string;
}

export interface Grammar {
  structure: string;
  examples: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: string;
  explanation?: string;
  image?: string;
}

export interface Unit {
  unit_id: number;
  unit_title: string;
  vocabulary: VocabWord[];
  grammar: Grammar;
  listening_passages?: Passage[];
  scramble_sentences?: SentenceItem[];
  qa_questions?: QAItem[];
  type?: "unit" | "revision";
  quiz_questions?: QuizQuestion[];
}

export function getVocabImage(word: string): string {
  const clean = word.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "");
  
  // Custom mappings for Icons8 color style
  const mappings: Record<string, string> = {
    "bike": "bicycle",
    "bikes": "bicycle",
    "burger": "hamburger",
    "burgers": "hamburger",
    "alligator": "crocodile",
    "meat": "steak",
    "fish": "fish-food",
    "sister": "girls",
    "child": "boy",
    "children": "children",
    "feet": "foot-print",
    "foot": "foot-print",
    "tooth": "tooth",
    "teeth": "tooth",
    "bus": "bus",
    "buses": "bus",
    "car": "car",
    "cars": "car",
    "table": "table",
    "books": "books",
    "book": "book",
    "apple": "apple",
    "apples": "apple",
    "tennis": "tennis",
    "computer": "computer",
    "baby": "baby",
    "fox": "fox",
  };

  const key = mappings[clean] || clean;
  return `https://img.icons8.com/color/144/${key}.png`;
}

export interface McQuestion { id: number; type: "mc"; question: string; options: string[]; correct: string }
export interface TfQuestion { id: number; type: "tf"; question: string; correct: boolean | string }
export type Question = McQuestion | TfQuestion;

export interface Passage {
  id: number;
  title: string;
  emoji: string;
  color: string;
  sentences: string[];
  questions: Question[];
}

export interface SentenceItem {
  id: number;
  words: string[];   // correct order
  hint?: string;     // Vietnamese hint
}

export interface QAItem {
  id: number;
  situation: string;      // Vietnamese context
  question: string;       // English question asked
  answers: string[];      // 4 options
  correct: string;
  explanation: string;    // why it's correct
}

// List of available units (metadata fallback for sidebar)
export const UNITS_METADATA = [
  { unit_id: 1, unit_title: "Personal Pronouns · Be · Have · Can", color: "from-violet-500 to-purple-600", emoji: "👋" },
  { unit_id: 2, unit_title: "Plurals · This/These · That/Those", color: "from-sky-500 to-blue-600", emoji: "🎈" },
  { unit_id: 3, unit_title: "Possessives · Whose", color: "from-emerald-500 to-teal-600", emoji: "🧸" },
  { unit_id: 4, unit_title: "Present Continuous", color: "from-amber-500 to-orange-600", emoji: "🏃" },
  { unit_id: 5, unit_title: "Present Simple", color: "from-pink-500 to-rose-600", emoji: "⏰" },
  { unit_id: 6, unit_title: "Present Simple vs Continuous", color: "from-violet-500 to-purple-600", emoji: "🔄" },
  { unit_id: 7, unit_title: "Prepositions of Place/Time", color: "from-indigo-500 to-blue-600", emoji: "📍" },
  { unit_id: 8, unit_title: "Articles (A/An - The)", color: "from-teal-500 to-green-600", emoji: "🍏" },
  { unit_id: 9, unit_title: "Plural Nouns · Countable/Uncountable", color: "from-yellow-500 to-amber-600", emoji: "🍇" },
  { unit_id: 10, unit_title: "Adjectives · Adverbs · Comparison", color: "from-red-500 to-orange-600", emoji: "🚀" },
  { unit_id: 11, unit_title: "Past Simple", color: "from-fuchsia-500 to-purple-600", emoji: "🦖" },
  { unit_id: 12, unit_title: "Subject/Object Pronouns", color: "from-blue-500 to-cyan-600", emoji: "👥" },
  { unit_id: 13, unit_title: "Future (Be going to / Will)", color: "from-emerald-500 to-teal-600", emoji: "🔮" },
  { unit_id: 14, unit_title: "Questions · Question Words", color: "from-orange-500 to-amber-600", emoji: "❓" },
  { unit_id: 15, unit_title: "Modal Verbs", color: "from-pink-500 to-rose-600", emoji: "🛡️" },
  { unit_id: 16, unit_title: "Conjunctions", color: "from-violet-500 to-indigo-600", emoji: "🔗" },
];
