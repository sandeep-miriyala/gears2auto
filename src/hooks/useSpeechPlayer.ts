"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function splitIntoChunks(text: string): string[] {
  const parts = text
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .flatMap((para) => para.split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/))
    .map((s) => s.trim())
    .filter(Boolean);

  const out: string[] = [];
  for (const p of parts) {
    if (p.length <= 220) {
      out.push(p);
      continue;
    }
    let buf = "";
    for (const seg of p.split(/(?<=[,;:])\s+/)) {
      if ((buf + " " + seg).trim().length > 220 && buf) {
        out.push(buf.trim());
        buf = seg;
      } else {
        buf = buf ? `${buf} ${seg}` : seg;
      }
    }
    if (buf.trim()) out.push(buf.trim());
  }
  return out;
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => /en-US|en-GB|en-IN/.test(v.lang) && /Google/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    voices[0]
  );
}

export interface UseSpeechPlayerOptions {
  text: string | undefined;
  initialChunk?: number;
  initialRate?: number;
  onChunkChange?: (chunkIndex: number) => void;
  onChapterEnd?: () => void;
}

export function useSpeechPlayer({
  text,
  initialChunk = 0,
  initialRate = 1,
  onChunkChange,
  onChapterEnd,
}: UseSpeechPlayerOptions) {
  const [chunks, setChunks] = useState<string[]>([]);
  const [chunkIndex, setChunkIndex] = useState(initialChunk);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(initialRate);
  const [supported, setSupported] = useState(true);
  const [noVoice, setNoVoice] = useState(false);

  const speakingRef = useRef(false);
  const chunkIndexRef = useRef(chunkIndex);
  const rateRef = useRef(rate);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const onChunkChangeRef = useRef(onChunkChange);
  const onChapterEndRef = useRef(onChapterEnd);

  useEffect(() => {
    onChunkChangeRef.current = onChunkChange;
  }, [onChunkChange]);
  useEffect(() => {
    onChapterEndRef.current = onChapterEnd;
  }, [onChapterEnd]);

  useEffect(() => {
    chunkIndexRef.current = chunkIndex;
  }, [chunkIndex]);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  // Voice support + selection
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      queueMicrotask(() => setSupported(false));
      return;
    }
    const update = () => {
      voiceRef.current = pickVoice();
      setNoVoice(speechSynthesis.getVoices().length === 0);
    };
    update();
    speechSynthesis.onvoiceschanged = update;
    const t = setTimeout(update, 1200);
    return () => clearTimeout(t);
  }, []);

  // Re-chunk when the chapter text changes
  useEffect(() => {
    const next = text ? splitIntoChunks(text) : [];
    queueMicrotask(() => {
      setChunks(next);
      setChunkIndex((idx) => Math.min(initialChunk ?? idx, Math.max(0, next.length - 1)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const stop = useCallback(() => {
    speakingRef.current = false;
    setSpeaking(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel();
  }, []);

  // Held in a ref (assigned from an effect, never during render) so the
  // function can call itself recursively — one SpeechSynthesisUtterance per
  // chunk — without the self-reference problems of a recursive useCallback.
  const speakFromRef = useRef<(idx: number, source: string[]) => void>(() => {});
  useEffect(() => {
    speakFromRef.current = (idx: number, source: string[]) => {
      if (idx >= source.length) {
        speakingRef.current = false;
        setSpeaking(false);
        onChapterEndRef.current?.();
        return;
      }
      const utter = new SpeechSynthesisUtterance(source[idx]);
      utter.rate = rateRef.current;
      if (voiceRef.current) utter.voice = voiceRef.current;
      utter.onend = () => {
        if (!speakingRef.current) return;
        const nextIdx = idx + 1;
        chunkIndexRef.current = nextIdx;
        setChunkIndex(nextIdx);
        onChunkChangeRef.current?.(nextIdx);
        speakFromRef.current(nextIdx, source);
      };
      utter.onerror = () => {
        if (!speakingRef.current) return;
        const nextIdx = idx + 1;
        chunkIndexRef.current = nextIdx;
        setChunkIndex(nextIdx);
        speakFromRef.current(nextIdx, source);
      };
      speechSynthesis.speak(utter);
    };
  });
  const speakFrom = useCallback((idx: number, source: string[]) => speakFromRef.current(idx, source), []);

  const play = useCallback(() => {
    if (!chunks.length || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    speakingRef.current = true;
    setSpeaking(true);
    speechSynthesis.cancel();
    speakFrom(chunkIndexRef.current, chunks);
  }, [chunks, speakFrom]);

  const pause = useCallback(() => {
    stop();
  }, [stop]);

  const toggle = useCallback(() => {
    if (speaking) {
      pause();
    } else {
      play();
    }
  }, [speaking, pause, play]);

  const seekTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(chunks.length - 1, idx));
      chunkIndexRef.current = clamped;
      setChunkIndex(clamped);
      onChunkChangeRef.current?.(clamped);
      if (speakingRef.current) {
        speechSynthesis.cancel();
        speakFrom(clamped, chunks);
      }
    },
    [chunks, speakFrom]
  );

  const skipBack = useCallback(() => seekTo(chunkIndexRef.current - 3), [seekTo]);
  const skipForward = useCallback(() => seekTo(chunkIndexRef.current + 3), [seekTo]);

  const changeRate = useCallback(
    (r: number) => {
      setRate(r);
      rateRef.current = r;
      if (speakingRef.current) {
        speechSynthesis.cancel();
        speakFrom(chunkIndexRef.current, chunks);
      }
    },
    [chunks, speakFrom]
  );

  // Stop speaking on unmount
  useEffect(() => stop, [stop]);

  return {
    chunks,
    chunkIndex,
    speaking,
    rate,
    supported,
    noVoice,
    play,
    pause,
    toggle,
    skipBack,
    skipForward,
    seekTo,
    changeRate,
    stop,
  };
}
