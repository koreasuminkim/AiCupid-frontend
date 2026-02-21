"use client";

import { useRef, useCallback } from "react";

/**
 * AI 응답 PCM 오디오 청크를 순서대로, 끊김 없이 재생하는 훅.
 *
 * Gemini Live는 24kHz, 16-bit little-endian mono PCM을 base64로 전송합니다.
 * 각 청크를 AudioContext 타임라인에 스케줄링해 seamless 재생을 구현합니다.
 */
export function useAudioQueue() {
    const audioCtxRef = useRef<AudioContext | null>(null);
    // 다음 청크가 재생될 AudioContext 타임스탬프 (초 단위)
    const nextStartTimeRef = useRef<number>(0);

    /** base64 PCM 청크를 디코딩해서 오디오 큐에 추가 */
    const enqueue = useCallback((base64: string, mimeType: string) => {
        if (!base64) return;

        // mimeType에서 샘플레이트 파싱 (예: "audio/pcm;rate=24000")
        const rateMatch = mimeType.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;

        // AudioContext 초기화 (사용자 제스처 이후 최초 한 번)
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
            audioCtxRef.current = new AudioContext({ sampleRate });
            nextStartTimeRef.current = 0;
        }

        const ctx = audioCtxRef.current;

        // base64 → Uint8Array
        const binaryStr = atob(base64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
            bytes[i] = binaryStr.charCodeAt(i);
        }

        // Int16 little-endian → Float32 (-1.0 ~ 1.0)
        const numSamples = Math.floor(bytes.length / 2);
        const float32 = new Float32Array(numSamples);
        const view = new DataView(bytes.buffer);
        for (let i = 0; i < numSamples; i++) {
            const int16 = view.getInt16(i * 2, true /* little-endian */);
            float32[i] = int16 / 32768;
        }

        // AudioBuffer 생성 및 스케줄링
        const buffer = ctx.createBuffer(1, numSamples, sampleRate);
        buffer.copyToChannel(float32, 0);

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);

        // 현재 시각보다 뒤에 스케줄 (첫 청크면 즉시 재생)
        const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
        source.start(startAt);

        // 다음 청크 시작점 = 이번 청크 끝나는 시점
        nextStartTimeRef.current = startAt + buffer.duration;
    }, []);

    /** AI 턴 종료 시 호출 — 다음 응답을 위해 스케줄 리셋 */
    const flush = useCallback(() => {
        nextStartTimeRef.current = 0;
    }, []);

    /** 세션 종료 시 AudioContext 닫기 */
    const close = useCallback(() => {
        audioCtxRef.current?.close();
        audioCtxRef.current = null;
        nextStartTimeRef.current = 0;
    }, []);

    return { enqueue, flush, close };
}
