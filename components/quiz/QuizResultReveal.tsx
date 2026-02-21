"use client";

import { motion } from "framer-motion";
import { Trophy, X, ChevronRight } from "lucide-react";

interface QuizResultRevealProps {
  wasCorrect: boolean;
  correctAnswer: string;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  onNext: () => void;
}

export function QuizResultReveal({
  wasCorrect,
  correctAnswer,
  questionIndex,
  totalQuestions,
  score,
  onNext,
}: QuizResultRevealProps) {
  const isLast = questionIndex === totalQuestions - 1;

  return (
    <motion.div
      className="flex flex-col items-center gap-4 py-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
    >
      {/* Result icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.4 }}
      >
        {wasCorrect ? (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center border border-white/20"
            style={{ background: "#1e1e1e" }}
          >
            <Trophy className="w-8 h-8 text-white/80" />
          </div>
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center border border-white/10"
            style={{ background: "#141414" }}
          >
            <X className="w-8 h-8 text-white/40" />
          </div>
        )}
      </motion.div>

      {/* Result text */}
      <div className="text-center">
        <p className="text-lg font-bold text-white/80">
          {wasCorrect ? "정답! 🎉" : "아쉽네요 😅"}
        </p>
        {!wasCorrect && (
          <p className="text-sm text-white/50 mt-1">
            정답: <span className="text-white/75">{correctAnswer}</span>
          </p>
        )}
        <p className="text-xs text-white/30 mt-2">
          현재 점수: {score} / {questionIndex + 1}
        </p>
      </div>

      {/* Next button */}
      <motion.button
        onClick={onNext}
        className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white/80 border border-white/15"
        style={{ background: "#1a1a1a" }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {isLast ? "결과 보기" : "다음 문제"}
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
