import type { Variants } from "framer-motion";

// Landing → Session transition
export const logoVariants: Variants = {
  center: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
  shrinkOut: {
    scale: 0.1,
    opacity: 0,
    y: -80,
    transition: { duration: 0.6, ease: [0.55, 0, 1, 0.45] },
  },
};

export const micButtonVariants: Variants = {
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.5, duration: 0.5, ease: "easeOut" },
  },
  hidden: {
    opacity: 0,
    y: 40,
    transition: { duration: 0.3 },
  },
};

// Avatar entrance
export const avatarVariants: Variants = {
  hidden: { scale: 0.5, opacity: 0, y: 80 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 180, damping: 22, delay: 0.15 },
  },
  exit: { scale: 0.5, opacity: 0, y: -80 },
};

// Pulsing ring for different avatar states
export const speakingRingVariants: Variants = {
  idle: { scale: 1, opacity: 0.2 },
  speaking: {
    scale: [1, 1.18, 1],
    opacity: [0.5, 0.9, 0.5],
    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
  },
  listening: {
    scale: [1, 1.08, 1],
    opacity: [0.2, 0.6, 0.2],
    transition: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
  },
  thinking: {
    scale: [1, 1.05, 1.1, 1.05, 1],
    opacity: [0.3, 0.5, 0.3, 0.5, 0.3],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

// Quiz backdrop (transparent)
export const quizBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

// Quiz card: scale from center
export const quizCardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.88, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 28 },
  },
  exit: { opacity: 0, scale: 0.92, y: 10, transition: { duration: 0.18 } },
};

export const quizQuestionVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.15, duration: 0.4, ease: "easeOut" },
  },
  exit: { opacity: 0, y: 20, transition: { duration: 0.2 } },
};

export const answerButtonVariants: Variants = {
  hidden: { opacity: 0, scale: 0.85, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: 0.25 + i * 0.07,
      type: "spring",
      stiffness: 220,
      damping: 22,
    },
  }),
  hover: { scale: 1.03, transition: { duration: 0.13 } },
  tap: { scale: 0.97 },
};

// Session panel entrance
export const sessionPanelVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.4 + i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};
