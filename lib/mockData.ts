import type { Persona, QuizQuestion, Mood } from "@/types";

export const PERSONAS: Persona[] = [
  {
    id: "hypebot",
    name: "HypeBot",
    description: "High-energy party host",
    accentColor: "rgba(255,255,255,0.70)",
    avatarGradient: "linear-gradient(135deg, #1c1c1c, #2a2a2a)",
    emoji: "🔥",
  },
  {
    id: "oracle",
    name: "The Oracle",
    description: "Calm, philosophical MC",
    accentColor: "rgba(255,255,255,0.65)",
    avatarGradient: "linear-gradient(135deg, #181818, #242424)",
    emoji: "🔮",
  },
  {
    id: "roastmaster",
    name: "Roastmaster",
    description: "Edgy, comedic host",
    accentColor: "rgba(255,255,255,0.60)",
    avatarGradient: "linear-gradient(135deg, #1a1a1a, #222222)",
    emoji: "😈",
  },
  {
    id: "narrator",
    name: "The Narrator",
    description: "Dramatic storyteller",
    accentColor: "rgba(255,255,255,0.55)",
    avatarGradient: "linear-gradient(135deg, #161616, #202020)",
    emoji: "📖",
  },
];

export const MOCK_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    question: "아이폰이 처음 출시된 연도는?",
    answers: ["2005년", "2007년", "2008년", "2010년"],
    correctIndex: 1,
    timeLimit: 20,
  },
  {
    id: "q2",
    question: "세계에서 가장 높은 산은?",
    answers: ["K2", "킬리만자로", "에베레스트", "몽블랑"],
    correctIndex: 2,
    timeLimit: 15,
  },
  {
    id: "q3",
    question: "React를 만든 회사는?",
    answers: ["Google", "Microsoft", "Meta (Facebook)", "Twitter"],
    correctIndex: 2,
    timeLimit: 20,
  },
  {
    id: "q4",
    question: "빛의 속도는 대략 초당 몇 km인가?",
    answers: ["150,000 km", "200,000 km", "300,000 km", "400,000 km"],
    correctIndex: 2,
    timeLimit: 25,
  },
];

export const MOOD_LABELS: Record<Mood, string> = {
  neutral: "Neutral",
  happy: "Happy 😊",
  hype: "HYPE 🔥",
  serious: "Serious 🎯",
  dramatic: "Dramatic 🎭",
};

export const MOOD_COLORS: Record<Mood, string> = {
  neutral: "#6b7280",
  happy: "#22c55e",
  hype: "#a855f7",
  serious: "#3b82f6",
  dramatic: "#ef4444",
};

export const MOOD_CYCLE: Mood[] = [
  "neutral",
  "happy",
  "hype",
  "serious",
  "dramatic",
];
