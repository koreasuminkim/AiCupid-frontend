"use client";

import { motion } from "framer-motion";
import type { Persona } from "@/types";

interface PersonaSelectorProps {
  personas: Persona[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function PersonaSelector({
  personas,
  selectedId,
  onSelect,
}: PersonaSelectorProps) {
  return (
    <div className="glass-card p-4 w-full">
      <p className="text-white/30 text-xs mb-3 uppercase tracking-wider">
        페르소나
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {personas.map((persona) => {
          const isSelected = persona.id === selectedId;
          return (
            <motion.button
              key={persona.id}
              onClick={() => onSelect(persona.id)}
              className="relative flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors"
              style={{
                background: isSelected ? `${persona.accentColor}20` : "transparent",
                border: `1px solid ${isSelected ? persona.accentColor + "60" : "rgba(255,255,255,0.1)"}`,
                color: isSelected ? persona.accentColor : "rgba(255,255,255,0.5)",
                boxShadow: isSelected ? `0 0 16px ${persona.accentColor}30` : "none",
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <span>{persona.emoji}</span>
              <span>{persona.name}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
