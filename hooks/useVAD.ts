"use client";

import { useRef, useState, useCallback } from "react";

// ── Tuning constants ──────────────────────────────────────
// ScriptProcessor buffer size — 4096 samples at 16kHz ≈ 256ms per chunk
const BUFFER_SIZE = 4096;
const ENERGY_THRESHOLD = 0.012; // RMS level that counts as "speech" (for UI indicator only)

interface UseAudioStreamOptions {
  /** Called every ~256ms with a base64-encoded PCM-16 chunk */
  onAudioChunk: (base64PCM: string) => void;
}

export interface AudioStreamReturn {
  isListening: boolean;
  isSpeaking: boolean; // UI-only RMS indicator
  startListening: () => Promise<void>;
  stopListening: () => void;
}

/** Convert Float32 PCM samples to Int16 PCM and base64-encode */
function float32ToBase64PCM(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    // Clamp to [-1, 1] then scale to Int16 range
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  // Int16Array → Uint8Array → base64
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/** RMS energy of a Float32 buffer */
function getRMS(buf: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    sum += buf[i] * buf[i];
  }
  return Math.sqrt(sum / buf.length);
}

export function useVAD({ onAudioChunk }: UseAudioStreamOptions): AudioStreamReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const audioCtxRef    = useRef<AudioContext | null>(null);
  const processorRef   = useRef<ScriptProcessorNode | null>(null);
  const streamRef      = useRef<MediaStream | null>(null);
  const onChunkRef     = useRef(onAudioChunk);
  onChunkRef.current   = onAudioChunk; // always latest without re-creating processor

  const startListening = useCallback(async () => {
    if (isListening) return;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    // 16kHz mono — required by Gemini Live PCM format
    const ctx = new AudioContext({ sampleRate: 16000 });
    audioCtxRef.current = ctx;

    const source = ctx.createMediaStreamSource(stream);

    // ScriptProcessorNode fires onaudioprocess every BUFFER_SIZE samples
    // At 16kHz: 4096 / 16000 ≈ 256ms per chunk
    const processor = ctx.createScriptProcessor(BUFFER_SIZE, 1, 1);
    processorRef.current = processor;

    processor.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0); // Float32Array, mono

      // Update isSpeaking state for UI (simple energy check)
      const rms = getRMS(input);
      setIsSpeaking(rms > ENERGY_THRESHOLD);

      // Encode and emit chunk
      const b64 = float32ToBase64PCM(input);
      onChunkRef.current(b64);
    };

    source.connect(processor);
    // Connect to destination is required for onaudioprocess to fire,
    // but we use a silent gain node to avoid feedback
    const silent = ctx.createGain();
    silent.gain.value = 0;
    processor.connect(silent);
    silent.connect(ctx.destination);

    setIsListening(true);
  }, [isListening]);

  const stopListening = useCallback(() => {
    processorRef.current?.disconnect();
    processorRef.current = null;
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    setIsListening(false);
    setIsSpeaking(false);
  }, []);

  return { isListening, isSpeaking, startListening, stopListening };
}
