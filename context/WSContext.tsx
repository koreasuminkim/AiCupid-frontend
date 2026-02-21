"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useVAD } from "@/hooks/useVAD";
import { useAudioQueue } from "@/hooks/useAudioQueue";
import { useAppContext } from "@/context/AppContext";
import { useQuizContext } from "@/context/QuizContext";
import type { ServerMessage } from "@/types/ws";

interface WSContextValue {
  /** Backend WebSocket is open */
  isConnected: boolean;
  /** User's mic is active and streaming */
  isSpeaking: boolean;
  /** Latest user speech transcript */
  transcript: string;
  /** Accumulated AI MC response text for the current turn */
  aiResponse: string;
  /** Start mic capture + WS session */
  startSession: () => Promise<void>;
  /** Stop mic capture + WS session */
  stopSession: () => void;
  /** Force Gemini to respond immediately (avatar tap) */
  forceCommit: () => void;
}

const WSContext = createContext<WSContextValue | null>(null);

export function WSProvider({ children }: { children: ReactNode }) {
  const { state, dispatch: appDispatch } = useAppContext();
  const { dispatch: quizDispatch } = useQuizContext();

  const [transcript, setTranscript] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const { enqueue, flush, close: closeAudio } = useAudioQueue();

  // For mp3 playback (Supertone mode) — use an <audio> element approach
  const audioElemRef = useRef<HTMLAudioElement | null>(null);

  /** Play a base64-encoded mp3 blob */
  const playMp3 = useCallback((base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "audio/mpeg" });
    const url = URL.createObjectURL(blob);

    if (!audioElemRef.current) {
      audioElemRef.current = new Audio();
    }
    const audio = audioElemRef.current;
    audio.src = url;
    audio.onended = () => URL.revokeObjectURL(url);
    audio.play().catch((e) => console.error("[WSContext] mp3 play failed:", e));
  }, []);

  // ── Handle incoming WebSocket messages ────────────────
  const handleMessage = useCallback(
    (msg: ServerMessage) => {
      switch (msg.type) {
        case "session_ready":
          console.log("[WS] Session ready:", msg.sessionId);
          break;

        case "avatar_state":
          appDispatch({ type: "SET_AVATAR_STATE", payload: msg.state });
          break;

        case "transcript":
          setTranscript(msg.text);
          break;

        case "ai_text":
          // Supertone mode: show AI text response
          setAiResponse(msg.text);
          break;

        case "ai_audio":
          if (msg.done) {
            // AI 턴 종료
            if (msg.mimeType !== "audio/mpeg") {
              // Gemini PCM mode
              flush();
            }
            setTimeout(() => {
              setAiResponse("");
              setTranscript("");
            }, 4000);
          } else {
            if (msg.mimeType === "audio/mpeg") {
              // Supertone mp3
              playMp3(msg.data);
            } else {
              // Gemini PCM chunks
              enqueue(msg.data, msg.mimeType);
            }
          }
          break;

        case "quiz":
          quizDispatch({ type: "OPEN_QUIZ", payload: msg.questions });
          break;

        case "error":
          console.error("[WS] Server error:", msg.message);
          break;
      }
    },
    [appDispatch, quizDispatch, enqueue, flush, playMp3]
  );

  const { isConnected, connect, disconnect, send } = useWebSocket({
    onMessage: handleMessage,
  });

  // ── VAD: continuous PCM chunks → send to backend ─────
  // thinking / speaking 중에는 audio_chunk 전송을 막아 Gemini가
  // 현재 응답을 중단없이 끝까지 생성하게 합니다.
  const handleAudioChunk = useCallback(
    (base64PCM: string) => {
      if (state.sessionSettings.avatarState !== "listening") return;
      send({ type: "audio_chunk", data: base64PCM });
    },
    [send, state.sessionSettings.avatarState]
  );

  const { isListening, isSpeaking, startListening, stopListening } = useVAD({
    onAudioChunk: handleAudioChunk,
  });

  // ── Public API ────────────────────────────────────────
  const startSession = useCallback(async () => {
    connect();
    await new Promise<void>((resolve) => setTimeout(resolve, 400));
    send({
      type: "init",
      personaId: state.sessionSettings.selectedPersonaId,
      ttsMode: state.sessionSettings.ttsMode,
    });
    await startListening();
  }, [connect, send, startListening, state.sessionSettings.selectedPersonaId, state.sessionSettings.ttsMode]);

  const stopSession = useCallback(() => {
    stopListening();
    disconnect();
    closeAudio();
    // Stop any playing mp3
    if (audioElemRef.current) {
      audioElemRef.current.pause();
      audioElemRef.current.src = "";
    }
    appDispatch({ type: "SET_AVATAR_STATE", payload: "idle" });
  }, [stopListening, disconnect, closeAudio, appDispatch]);

  /** VAD가 발화 종료를 잡지 못할 때 아바타 탭으로 Gemini에게 즉시 응답 요청 */
  const forceCommit = useCallback(() => {
    if (!isConnected) return;
    send({ type: "force_commit" });
  }, [isConnected, send]);

  return (
    <WSContext.Provider
      value={{ isConnected, isSpeaking, transcript, aiResponse, startSession, stopSession, forceCommit }}
    >
      {children}
    </WSContext.Provider>
  );
}

export function useWSContext(): WSContextValue {
  const ctx = useContext(WSContext);
  if (!ctx) throw new Error("useWSContext must be used within WSProvider");
  return ctx;
}
