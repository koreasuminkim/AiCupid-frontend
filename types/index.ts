// App-level phase machine
export type AppPhase = "landing" | "transitioning" | "session";

// Avatar animation state machine
export type AvatarState = "idle" | "listening" | "speaking" | "thinking";

// Mood system
export type Mood = "neutral" | "happy" | "hype" | "serious" | "dramatic";

// Quiz answer colors (Kahoot style)
export type AnswerColor = "red" | "blue" | "yellow" | "green";

// AI Persona definition
export interface Persona {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  avatarGradient: string;
  emoji: string;
}

// Quiz types
export interface QuizQuestion {
  id: string;
  question: string;
  answers: [string, string, string, string];
  correctIndex: number;
  timeLimit: number;
}

export interface QuizState {
  isOpen: boolean;
  questions: QuizQuestion[];
  currentQuestion: QuizQuestion | null;
  questionIndex: number;
  selectedAnswer: number | null;
  isRevealed: boolean;
  score: number;
  totalQuestions: number;
}

// Session settings
export interface SessionSettings {
  vadSensitivity: number;
  selectedPersonaId: string;
  currentMood: Mood;
  avatarState: AvatarState;
  ttsMode: "gemini" | "supertone";
}
