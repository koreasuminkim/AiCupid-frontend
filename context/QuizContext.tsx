"use client";

import {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
  type Dispatch,
} from "react";
import type { QuizState, QuizQuestion } from "@/types";

type QuizAction =
  | { type: "OPEN_QUIZ"; payload: QuizQuestion[] }
  | { type: "SELECT_ANSWER"; payload: number }
  | { type: "REVEAL_ANSWER" }
  | { type: "NEXT_QUESTION" }
  | { type: "CLOSE_QUIZ" };

const initialQuizState: QuizState = {
  isOpen: false,
  questions: [],
  currentQuestion: null,
  questionIndex: 0,
  selectedAnswer: null,
  isRevealed: false,
  score: 0,
  totalQuestions: 0,
};

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "OPEN_QUIZ":
      return {
        ...initialQuizState,
        isOpen: true,
        questions: action.payload,
        currentQuestion: action.payload[0] ?? null,
        totalQuestions: action.payload.length,
      };
    case "SELECT_ANSWER":
      if (state.isRevealed || state.selectedAnswer !== null) return state;
      return { ...state, selectedAnswer: action.payload };
    case "REVEAL_ANSWER": {
      const isCorrect =
        state.selectedAnswer === state.currentQuestion?.correctIndex;
      return {
        ...state,
        isRevealed: true,
        score: isCorrect ? state.score + 1 : state.score,
      };
    }
    case "NEXT_QUESTION": {
      const nextIndex = state.questionIndex + 1;
      const nextQuestion = state.questions[nextIndex] ?? null;
      if (!nextQuestion) {
        return { ...state, isOpen: false };
      }
      return {
        ...state,
        questionIndex: nextIndex,
        currentQuestion: nextQuestion,
        selectedAnswer: null,
        isRevealed: false,
      };
    }
    case "CLOSE_QUIZ":
      return { ...initialQuizState };
    default:
      return state;
  }
}

const QuizContext = createContext<{
  quizState: QuizState;
  dispatch: Dispatch<QuizAction>;
} | null>(null);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [quizState, dispatch] = useReducer(quizReducer, initialQuizState);
  return (
    <QuizContext.Provider value={{ quizState, dispatch }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuizContext() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuizContext must be used within QuizProvider");
  return ctx;
}
