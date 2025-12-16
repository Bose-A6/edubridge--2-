
export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
  explanation: string;
  topic: string;
}

export interface UserStats {
  totalQuizzesTaken: number;
  averageScore: number;
  videosWatched: number;
  masteryByTopic: {
    topic: string;
    level: number; // 0-100
  }[];
  recentActivity: {
    date: string;
    quizName: string;
    topic: string;
    score: number;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  sources?: { title: string; uri: string }[];
}

export interface VideoItem {
  id: string;
  title: string;
  description?: string;
  url: string; // Blob URL or external URL
  isGenerated: boolean;
  thumbnail?: string;
  topic?: string;
}

export type AppView = 'home' | 'quiz' | 'videos' | 'assistant' | 'dashboard';

export interface AIContext {
  currentView: AppView;
  quizState?: {
    currentQuestion?: QuizQuestion;
    selectedAnswer?: number | null;
    isCorrect?: boolean;
  };
  stats?: UserStats;
}