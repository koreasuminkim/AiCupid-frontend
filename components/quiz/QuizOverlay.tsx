"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useQuizContext } from "@/context/QuizContext";
import { useAppContext } from "@/context/AppContext";
import { QuizQuestion } from "./QuizQuestion";
import { QuizTimer } from "./QuizTimer";
import { QuizAnswerGrid } from "./QuizAnswerGrid";
import { QuizResultReveal } from "./QuizResultReveal";
import { quizBackdropVariants, quizCardVariants } from "@/lib/animations";
import { PERSONAS } from "@/lib/mockData";
import { X } from "lucide-react";

function QuizAvatar({ emoji, layoutId }: { emoji: string; layoutId?: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        className="w-16 h-16 rounded-full flex items-center justify-center border border-white/10"
        style={{ background: "#1a1a1a" }}
        layoutId={layoutId}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <span className="text-3xl select-none">{emoji}</span>
      </motion.div>

      {/* Speaking bounce dots */}
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-white/40"
            animate={{ y: [0, -5, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{
              duration: 0.65,
              repeat: Infinity,
              delay: i * 0.18,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function QuizOverlay() {
  const { quizState, dispatch } = useQuizContext();
  const { state: appState } = useAppContext();

  const currentPersona =
    PERSONAS.find(
      (p) => p.id === appState.sessionSettings.selectedPersonaId
    ) ?? PERSONAS[0];

  const handleSelectAnswer = (index: number) => {
    dispatch({ type: "SELECT_ANSWER", payload: index });
    setTimeout(() => dispatch({ type: "REVEAL_ANSWER" }), 500);
  };

  const handleTimeUp = () => dispatch({ type: "REVEAL_ANSWER" });
  const handleNext = () => dispatch({ type: "NEXT_QUESTION" });
  const handleClose = () => dispatch({ type: "CLOSE_QUIZ" });

  return (
    <AnimatePresence>
      {quizState.isOpen && quizState.currentQuestion && (
        <>
          {/* Transparent blurred backdrop */}
          <motion.div
            className="fixed inset-0 z-40"
            style={{
              background: "rgba(8, 8, 8, 0.55)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
            variants={quizBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleClose}
          />

          {/* Centered card — scales in from center */}
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none">
            <motion.div
              className="w-full max-w-lg rounded-3xl overflow-hidden pointer-events-auto"
              style={{
                background: "rgba(12, 12, 12, 0.90)",
                border: "1px solid rgba(255,255,255,0.10)",
                backdropFilter: "blur(6px)",
                boxShadow: "0 28px 72px rgba(0,0,0,0.65)",
              }}
              variants={quizCardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Avatar + Question */}
              <div className="flex flex-col items-center pt-8 pb-4 px-6">
                <QuizAvatar emoji={currentPersona.emoji} layoutId="avatar" />
                <div className="mt-5 w-full">
                  <QuizQuestion
                    question={quizState.currentQuestion.question}
                    questionIndex={quizState.questionIndex}
                    total={quizState.totalQuestions}
                  />
                </div>
              </div>

              {/* Timer + close */}
              <div className="flex items-center justify-between px-6 mb-3">
                <QuizTimer
                  key={quizState.questionIndex}
                  totalSeconds={quizState.currentQuestion.timeLimit}
                  onTimeUp={handleTimeUp}
                  isPaused={quizState.isRevealed}
                />
                <button
                  onClick={handleClose}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white/20 hover:text-white/50 hover:bg-white/10 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-px bg-white/5 mx-6" />

              {/* Answer grid */}
              <div className="px-5 py-5">
                <QuizAnswerGrid
                  answers={quizState.currentQuestion.answers}
                  correctIndex={quizState.currentQuestion.correctIndex}
                  selectedAnswer={quizState.selectedAnswer}
                  isRevealed={quizState.isRevealed}
                  onSelect={handleSelectAnswer}
                />

                {quizState.isRevealed && (
                  <QuizResultReveal
                    wasCorrect={
                      quizState.selectedAnswer ===
                      quizState.currentQuestion.correctIndex
                    }
                    correctAnswer={
                      quizState.currentQuestion.answers[
                        quizState.currentQuestion.correctIndex
                      ]
                    }
                    questionIndex={quizState.questionIndex}
                    totalQuestions={quizState.totalQuestions}
                    score={quizState.score}
                    onNext={handleNext}
                  />
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
