"use client";

import type { AnswerColor } from "@/types";
import { QuizAnswerButton } from "./QuizAnswerButton";

const ANSWER_COLORS: AnswerColor[] = ["red", "blue", "yellow", "green"];

interface QuizAnswerGridProps {
  answers: [string, string, string, string];
  correctIndex: number;
  selectedAnswer: number | null;
  isRevealed: boolean;
  onSelect: (index: number) => void;
}

export function QuizAnswerGrid({
  answers,
  correctIndex,
  selectedAnswer,
  isRevealed,
  onSelect,
}: QuizAnswerGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {answers.map((answer, i) => (
        <QuizAnswerButton
          key={i}
          answer={answer}
          color={ANSWER_COLORS[i]}
          index={i}
          isRevealed={isRevealed}
          isCorrect={i === correctIndex}
          isSelected={selectedAnswer === i}
          isDisabled={selectedAnswer !== null || isRevealed}
          onSelect={() => onSelect(i)}
        />
      ))}
    </div>
  );
}
