"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";

interface QuizTimerProps {
  totalSeconds: number;
  onTimeUp: () => void;
  isPaused: boolean;
}

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function QuizTimer({ totalSeconds, onTimeUp, isPaused }: QuizTimerProps) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setRemaining(totalSeconds);
  }, [totalSeconds]);

  useEffect(() => {
    if (isPaused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, onTimeUp, totalSeconds]);

  const progress = remaining / totalSeconds;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const getColor = () => {
    if (progress > 0.5) return "rgba(255,255,255,0.70)";
    if (progress > 0.25) return "rgba(255,255,255,0.45)";
    return "rgba(255,255,255,0.25)";
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 72 72">
          {/* Background circle */}
          <circle
            cx="36"
            cy="36"
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="5"
          />
          {/* Progress circle */}
          <motion.circle
            cx="36"
            cy="36"
            r={RADIUS}
            fill="none"
            stroke={getColor()}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: "linear" }}
            style={{ filter: `drop-shadow(0 0 4px rgba(255,255,255,0.2))` }}
          />
        </svg>
        {/* Time number */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="text-xl font-bold tabular-nums"
            style={{ color: getColor() }}
            key={remaining}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            {remaining}
          </motion.span>
        </div>
      </div>
    </div>
  );
}
