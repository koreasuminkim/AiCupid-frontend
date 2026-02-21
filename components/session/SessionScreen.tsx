"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { useQuizContext } from "@/context/QuizContext";
import { useWSContext } from "@/context/WSContext";
import { AvatarCore } from "./AvatarCore";
import { WaveformIndicator } from "./WaveformIndicator";
import { PERSONAS, MOCK_QUIZ_QUESTIONS } from "@/lib/mockData";
import { sessionPanelVariants } from "@/lib/animations";
import type { AvatarState } from "@/types";
import { ChevronLeft, Wifi, WifiOff } from "lucide-react";

const AVATAR_STATES: AvatarState[] = ["idle", "listening", "speaking", "thinking"];

export function SessionScreen() {
  const router = useRouter();
  const { state, dispatch } = useAppContext();
  const { quizState, dispatch: quizDispatch } = useQuizContext();
  const { isConnected, isSpeaking, transcript, aiResponse, startSession, stopSession, forceCommit } =
    useWSContext();

  const { sessionSettings } = state;
  const currentPersona =
    PERSONAS.find((p) => p.id === sessionSettings.selectedPersonaId) ?? PERSONAS[0];

  // Demo: manual avatar cycle only when not connected to backend
  const cycleAvatarState = () => {
    if (isConnected) return;
    const currentIdx = AVATAR_STATES.indexOf(sessionSettings.avatarState);
    const nextState = AVATAR_STATES[(currentIdx + 1) % AVATAR_STATES.length];
    dispatch({ type: "SET_AVATAR_STATE", payload: nextState });
  };

  const handleBack = () => {
    stopSession();
    dispatch({ type: "GO_LANDING" });
    router.push("/");
  };

  const startQuiz = () => {
    quizDispatch({ type: "OPEN_QUIZ", payload: MOCK_QUIZ_QUESTIONS });
  };

  const handleConnectionToggle = () => {
    if (isConnected) {
      stopSession();
    } else {
      startSession();
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-8">
      {/* Top bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <motion.button
          onClick={handleBack}
          className="flex items-center gap-1 text-white/25 hover:text-white/55 transition-colors text-sm"
          whileHover={{ x: -2 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <ChevronLeft className="w-4 h-4" />
          뒤로
        </motion.button>

        <div className="flex items-center gap-2">
          {/* TTS mode toggle — only when not connected */}
          {!isConnected && (
            <motion.button
              onClick={() =>
                dispatch({
                  type: "SET_TTS_MODE",
                  payload:
                    sessionSettings.ttsMode === "gemini"
                      ? "supertone"
                      : "gemini",
                })
              }
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-all ${sessionSettings.ttsMode === "supertone"
                ? "border-violet-400/40 text-violet-300/70 hover:border-violet-400/60"
                : "border-white/10 text-white/25 hover:border-white/20 hover:text-white/45"
                }`}
              whileTap={{ scale: 0.92 }}
              title={
                sessionSettings.ttsMode === "supertone"
                  ? "Supertone TTS 모드"
                  : "Gemini Live 모드"
              }
            >
              {sessionSettings.ttsMode === "supertone" ? "🔊 Supertone" : "🎙 Gemini"}
            </motion.button>
          )}

          {/* Live/demo connection toggle */}
          <motion.button
            onClick={handleConnectionToggle}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-all ${isConnected
              ? "border-white/25 text-white/55 hover:border-white/10 hover:text-white/20"
              : "border-white/10 text-white/20 hover:border-white/25 hover:text-white/45"
              }`}
            whileTap={{ scale: 0.92 }}
          >
            {isConnected ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            {isConnected ? "연결됨" : "연결"}
          </motion.button>

          {/* Dev quiz trigger */}
          <motion.button
            onClick={startQuiz}
            className="text-white/15 hover:text-white/35 text-xs transition-colors px-2 py-1 rounded border border-white/10 hover:border-white/20"
            whileTap={{ scale: 0.92 }}
          >
            quiz
          </motion.button>
        </div>
      </div>

      {/* Avatar — fades when quiz opens */}
      <motion.div
        className="flex-1 flex flex-col items-center justify-center gap-8"
        animate={
          quizState.isOpen
            ? { opacity: 0, scale: 0.75, y: -30 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ type: "spring", stiffness: 220, damping: 28 }}
      >
        <motion.div
          custom={0}
          variants={sessionPanelVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center gap-8"
        >
          <AvatarCore
            avatarState={sessionSettings.avatarState}
            persona={currentPersona}
            layoutId="avatar"
            onTap={forceCommit}
            tapEnabled={isConnected}
          />

          <WaveformIndicator avatarState={sessionSettings.avatarState} />

          {/* Live transcript / AI response */}
          <AnimatePresence mode="wait">
            {aiResponse ? (
              <motion.p
                key="ai"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-white/55 text-sm text-center max-w-xs leading-relaxed"
              >
                {aiResponse}
              </motion.p>
            ) : transcript ? (
              <motion.p
                key="transcript"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 0.3, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-white/30 text-xs text-center max-w-xs italic"
              >
                &ldquo;{transcript}&rdquo;
              </motion.p>
            ) : null}
          </AnimatePresence>

          {/* Recording indicator */}
          <AnimatePresence>
            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 text-white/30 text-xs"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-pulse" />
                녹음 중...
              </motion.div>
            )}
          </AnimatePresence>

          {/* Demo button — only when not connected */}
          {!isConnected && (
            <motion.button
              onClick={cycleAvatarState}
              className="px-4 py-1.5 rounded-full text-xs text-white/20 hover:text-white/45 border border-white/10 hover:border-white/20 transition-all"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              상태 전환 (데모)
            </motion.button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
