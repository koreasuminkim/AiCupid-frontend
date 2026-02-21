// WebSocket message types shared between frontend hooks and WSContext
import type { QuizQuestion, AvatarState } from "@/types";

export type { QuizQuestion, AvatarState };

// ── Server → Client ──────────────────────────────────────
export type ServerMessage =
  | { type: "session_ready"; sessionId: string }
  | { type: "transcript"; text: string }
  | { type: "ai_text"; text: string }
  | { type: "ai_audio"; data: string; mimeType: string; done: boolean }
  | { type: "avatar_state"; state: AvatarState }
  | { type: "quiz"; questions: QuizQuestion[] }
  | { type: "error"; message: string };

// ── Client → Server ──────────────────────────────────────
export type ClientMessage =
  | { type: "init"; personaId: string; ttsMode?: "gemini" | "supertone" }
  | { type: "audio_chunk"; data: string }
  | { type: "force_commit" }
  | { type: "quiz_answer"; sessionId: string; questionId: string; answerIndex: number };
