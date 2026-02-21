"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Mood } from "@/types";
import { MOOD_LABELS, MOOD_COLORS } from "@/lib/mockData";

interface MoodBadgeProps {
  mood: Mood;
}

export function MoodBadge({ mood }: MoodBadgeProps) {
  const color = MOOD_COLORS[mood];
  const label = MOOD_LABELS[mood];

  return (
    <div className="flex items-center gap-2">
      <span className="text-white/30 text-xs">무드</span>
      <AnimatePresence mode="wait">
        <motion.div
          key={mood}
          className="px-3 py-1 rounded-full text-xs font-medium"
          style={{
            background: `${color}20`,
            border: `1px solid ${color}50`,
            color: color,
            boxShadow: `0 0 12px ${color}30`,
          }}
          initial={{ opacity: 0, scale: 0.8, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 4 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
        >
          {label}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
