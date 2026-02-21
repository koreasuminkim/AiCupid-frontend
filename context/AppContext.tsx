"use client";

import {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
  type Dispatch,
} from "react";
import type { AppPhase, AvatarState, Mood, SessionSettings } from "@/types";
import { PERSONAS } from "@/lib/mockData";

interface AppState {
  phase: AppPhase;
  sessionSettings: SessionSettings;
}

type AppAction =
  | { type: "START_TRANSITION" }
  | { type: "SESSION_READY" }
  | { type: "GO_LANDING" }
  | { type: "SET_VAD"; payload: number }
  | { type: "SET_PERSONA"; payload: string }
  | { type: "SET_MOOD"; payload: Mood }
  | { type: "SET_AVATAR_STATE"; payload: AvatarState }
  | { type: "SET_TTS_MODE"; payload: "gemini" | "supertone" };

const initialState: AppState = {
  phase: "landing",
  sessionSettings: {
    vadSensitivity: 0.5,
    selectedPersonaId: PERSONAS[0].id,
    currentMood: "neutral",
    avatarState: "idle",
    ttsMode: "gemini",
  },
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "START_TRANSITION":
      return { ...state, phase: "transitioning" };
    case "SESSION_READY":
      return { ...state, phase: "session" };
    case "GO_LANDING":
      return { ...state, phase: "landing", sessionSettings: { ...state.sessionSettings, avatarState: "idle" } };
    case "SET_VAD":
      return {
        ...state,
        sessionSettings: {
          ...state.sessionSettings,
          vadSensitivity: action.payload,
        },
      };
    case "SET_PERSONA":
      return {
        ...state,
        sessionSettings: {
          ...state.sessionSettings,
          selectedPersonaId: action.payload,
        },
      };
    case "SET_MOOD":
      return {
        ...state,
        sessionSettings: {
          ...state.sessionSettings,
          currentMood: action.payload,
        },
      };
    case "SET_AVATAR_STATE":
      return {
        ...state,
        sessionSettings: {
          ...state.sessionSettings,
          avatarState: action.payload,
        },
      };
    case "SET_TTS_MODE":
      return {
        ...state,
        sessionSettings: {
          ...state.sessionSettings,
          ttsMode: action.payload,
        },
      };
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
