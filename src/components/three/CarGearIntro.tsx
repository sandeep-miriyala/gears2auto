"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { CarScene } from "./CarScene";
import { playEngineIntro, soundPreference, setSoundPreference } from "@/lib/engineSound";

const LINES = [
  "// shifting gears...",
  "manual_coding = \"C#, loops, boilerplate\"",
  "ai_coding = compile(manual_coding, target=\"Python + LLMs\")",
  "> ready to drive. press play to listen.",
];

function useTypedLines(active: boolean) {
  const [shown, setShown] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (!active) return;
    let lineIdx = 0;
    let charIdx = 0;
    let cancelled = false;

    function typeNext() {
      if (cancelled) return;
      if (lineIdx >= LINES.length) return;
      const line = LINES[lineIdx];
      if (charIdx <= line.length) {
        setCurrent(line.slice(0, charIdx));
        charIdx++;
        setTimeout(typeNext, 16 + Math.random() * 20);
      } else {
        setShown((s) => [...s, line]);
        setCurrent("");
        lineIdx++;
        charIdx = 0;
        setTimeout(typeNext, 220);
      }
    }
    typeNext();
    return () => {
      cancelled = true;
    };
  }, [active]);

  return { shown, current };
}

export default function CarGearIntro({ onDone }: { onDone: () => void }) {
  const [closing, setClosing] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const elapsedRef = useRef(0);
  const { shown, current } = useTypedLines(true);

  useEffect(() => {
    const t = setTimeout(() => setClosing(true), 3400);
    const t2 = setTimeout(onDone, 3900);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Reflect any earlier choice in the icon, and try to honor it — browsers
    // may still block this without a fresh gesture, in which case it's a
    // silent no-op and the person can just tap the button instead.
    const wantsSound = soundPreference();
    queueMicrotask(() => setSoundOn(wantsSound));
    if (wantsSound) playEngineIntro();
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    setSoundPreference(next);
    if (next) playEngineIntro();
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] transition-opacity duration-500 ${
        closing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={closing}
    >
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <button
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)] rounded-md px-3 py-1.5"
        >
          {soundOn ? "🔊 Engine sound on" : "🔈 Play engine sound"}
        </button>
        <button
          onClick={onDone}
          className="text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)] rounded-md px-3 py-1.5"
        >
          Skip →
        </button>
      </div>
      <div className="w-full max-w-md h-56 sm:h-64">
        <Canvas camera={{ position: [0, 1.1, 5], fov: 42 }} dpr={[1, 1.6]}>
          <CarScene variant="intro" elapsedRef={elapsedRef} />
        </Canvas>
      </div>
      <div className="mono text-[12.5px] sm:text-sm text-left w-[88%] max-w-md mt-2 min-h-[110px] leading-relaxed">
        {shown.map((l, i) => (
          <div key={i} className="text-[var(--accent2)]">
            {l}
          </div>
        ))}
        {current && (
          <div className="text-[var(--accent2)]">
            {current}
            <span className="caret">▌</span>
          </div>
        )}
      </div>
      <div className="text-[13px] text-[var(--muted)] mt-5">C# to Python &amp; AI — the audiobook edition</div>
    </div>
  );
}

export function CarGearAmbient() {
  const elapsedRef = useRef(0);
  return (
    <div className="absolute inset-0 opacity-70">
      <Canvas camera={{ position: [0, 1.1, 5], fov: 42 }} dpr={[1, 1.5]}>
        <CarScene variant="ambient" elapsedRef={elapsedRef} />
      </Canvas>
    </div>
  );
}
