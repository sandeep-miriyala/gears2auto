"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "gears2auto_progress_v1";

export interface Progress {
  chapter: number;
  chunk: number;
  rate: number;
}

export function loadProgress(): Progress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Progress) : null;
  } catch {
    return null;
  }
}

export function saveProgress(p: Progress) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    // Deferred a tick: this mirrors componentDidMount-style hydration-safe reads
    // (server/initial render has no localStorage, so we load it just after mount).
    queueMicrotask(() => setProgress(loadProgress()));
  }, []);

  const update = useCallback((p: Progress) => {
    setProgress(p);
    saveProgress(p);
  }, []);

  return { progress, update };
}
