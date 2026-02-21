"use client";

import { motion, LayoutGroup } from "framer-motion";
import { SessionScreen } from "@/components/session/SessionScreen";
import { QuizOverlay } from "@/components/quiz/QuizOverlay";

export default function SessionPage() {
  return (
    <motion.main
      className="relative min-h-screen overflow-hidden bg-hero-gradient"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <LayoutGroup>
        <SessionScreen />
        <QuizOverlay />
      </LayoutGroup>
    </motion.main>
  );
}
