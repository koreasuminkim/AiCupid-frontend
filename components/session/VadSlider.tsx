"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

interface VadSliderProps {
  value: number;
  onChange: (v: number) => void;
}

export function VadSlider({ value, onChange }: VadSliderProps) {
  return (
    <div className="glass-card p-4 w-full">
      <div className="flex items-center justify-between mb-3">
        <p className="text-white/30 text-xs uppercase tracking-wider">
          VAD 민감도
        </p>
        <span className="text-neon-purple text-xs font-mono">
          {Math.round(value * 100)}%
        </span>
      </div>

      <SliderPrimitive.Root
        className="relative flex items-center w-full h-5 select-none touch-none"
        value={[value]}
        min={0}
        max={1}
        step={0.01}
        onValueChange={([v]) => onChange(v)}
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <SliderPrimitive.Range
            className="absolute h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #7c3aed, #06b6d4)",
            }}
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className={cn(
            "block w-5 h-5 rounded-full cursor-pointer",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple"
          )}
          style={{
            background: "linear-gradient(135deg, #a855f7, #3b82f6)",
            boxShadow: "0 0 10px rgba(168, 85, 247, 0.6)",
          }}
        />
      </SliderPrimitive.Root>

      <div className="flex justify-between mt-2">
        <span className="text-white/20 text-xs">덜 민감</span>
        <span className="text-white/20 text-xs">더 민감</span>
      </div>
    </div>
  );
}
