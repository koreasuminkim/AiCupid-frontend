"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import type { ServerMessage, ClientMessage } from "@/types/ws";

const WS_URL =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_WS_URL
    ? process.env.NEXT_PUBLIC_WS_URL
    : "ws://localhost:8080";

const MAX_RETRIES = 3;

interface UseWebSocketOptions {
  onMessage: (msg: ServerMessage) => void;
  /** If true, connect immediately on mount */
  autoConnect?: boolean;
}

export interface WebSocketReturn {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  send: (msg: ClientMessage) => void;
}

export function useWebSocket({
  onMessage,
  autoConnect = false,
}: UseWebSocketOptions): WebSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef      = useRef<WebSocket | null>(null);
  const retriesRef = useRef(0);
  const onMsgRef   = useRef(onMessage);
  onMsgRef.current = onMessage; // always up to date without dep array

  const connect = useCallback(() => {
    // Don't open a second connection
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      retriesRef.current = 0;
      console.log("[WS] Connected to", WS_URL);
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      try {
        const msg = JSON.parse(event.data) as ServerMessage;
        onMsgRef.current(msg);
      } catch {
        console.error("[WS] Malformed message:", event.data);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (retriesRef.current < MAX_RETRIES) {
        retriesRef.current++;
        const delay = retriesRef.current * 1500;
        console.log(`[WS] Reconnecting in ${delay}ms (attempt ${retriesRef.current}/${MAX_RETRIES})`);
        setTimeout(connect, delay);
      } else {
        console.warn("[WS] Max retries reached");
      }
    };

    ws.onerror = () => {
      console.error("[WS] Connection error");
    };
  }, []);

  const disconnect = useCallback(() => {
    retriesRef.current = MAX_RETRIES; // prevent auto-reconnect
    wsRef.current?.close();
  }, []);

  const send = useCallback((msg: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    } else {
      console.warn("[WS] Cannot send — not connected");
    }
  }, []);

  useEffect(() => {
    if (autoConnect) connect();
    return () => {
      retriesRef.current = MAX_RETRIES;
      wsRef.current?.close();
    };
  }, [autoConnect, connect]);

  return { isConnected, connect, disconnect, send };
}
