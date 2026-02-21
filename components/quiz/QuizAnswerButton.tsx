"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { answerButtonVariants } from "@/lib/animations";
import type { AnswerColor } from "@/types";

const ICON_MAP: Record<AnswerColor, string> = {
  red: "▲",
  blue: "◆",
  yellow: "●",
  green: "■",
};

interface QuizAnswerButtonProps {
  answer: string;
  color: AnswerColor;
  index: number;
  isRevealed: boolean;
  isCorrect: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: () => void;
}

export function QuizAnswerButton({
  answer,
  color,
  index,
  isRevealed,
  isCorrect,
  isSelected,
  isDisabled,
  onSelect,
}: QuizAnswerButtonProps) {
  const getStyle = () => {
    if (!isRevealed) {
      return {
        background: "#1a1a1a",
        opacity: 1,
        border: isSelected
          ? "2px solid rgba(255,255,255,0.55)"
          : "2px solid rgba(255,255,255,0.10)",
      };
    }
    if (isCorrect) {
      return {
        background: "#1e1e1e",
        opacity: 1,
        border: "2px solid rgba(255,255,255,0.50)",
      };
    }
    if (isSelected && !isCorrect) {
      return {
        background: "#141414",
        opacity: 0.5,
        border: "2px solid rgba(255,255,255,0.15)",
      };
    }
    return {
      background: "#111111",
      opacity: 0.3,
      border: "2px solid transparent",
    };
  };

  return (
    <motion.button
      onClick={onSelect}
      disabled={isDisabled}
      className="relative w-full h-full min-h-[80px] rounded-2xl flex items-center gap-3 px-5 py-4 text-left font-semibold text-white text-base cursor-pointer disabled:cursor-not-allowed"
      style={getStyle()}
      custom={index}
      variants={answerButtonVariants}
      initial="hidden"
      animate="visible"
      whileHover={!isDisabled ? "hover" : undefined}
      whileTap={!isDisabled ? "tap" : undefined}
    >
      {/* Shape icon */}
      <span className="text-white/40 text-sm flex-shrink-0">{ICON_MAP[color]}</span>
      <span className="flex-1 text-white/80">{answer}</span>

      {/* Reveal icon */}
      {isRevealed && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
          className="flex-shrink-0"
        >
          {isCorrect ? (
            <Check className="w-6 h-6 text-white/80" />
          ) : isSelected ? (
            <X className="w-6 h-6 text-white/40" />
          ) : null}
        </motion.div>
      )}
    </motion.button>
  );
}
