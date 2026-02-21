"use client";

import { motion, AnimatePresence } from "framer-motion";
import { quizQuestionVariants } from "@/lib/animations";

interface QuizQuestionProps {
  question: string;
  questionIndex: number;
  total: number;
}

export function QuizQuestion({
  question,
  questionIndex,
  total,
}: QuizQuestionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={questionIndex}
        className="text-center"
        variants={quizQuestionVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <p className="text-white/40 text-sm mb-3 uppercase tracking-widest">
          {questionIndex + 1} / {total}
        </p>
        <h2 className="text-2xl font-bold text-white leading-tight max-w-xl mx-auto">
          {question}
        </h2>
      </motion.div>
    </AnimatePresence>
  );
}
