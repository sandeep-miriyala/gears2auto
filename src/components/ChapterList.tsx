"use client";

import type { ChapterMeta } from "@/lib/types";

export default function ChapterList({
  chapters,
  currentNum,
  onSelect,
}: {
  chapters: ChapterMeta[];
  currentNum: number | null;
  onSelect: (ch: ChapterMeta) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {chapters.map((ch) => {
        const active = ch.num === currentNum;
        const mins = Math.max(1, Math.round(ch.chars / 1100));
        return (
          <button
            key={ch.num}
            onClick={() => onSelect(ch)}
            className={`group text-left flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
              active
                ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                : "border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--panel-hover)]"
            }`}
          >
            <div
              className={`mono shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-[13px] font-bold ${
                active ? "bg-[var(--accent)] text-[#06111f]" : "bg-[var(--bg-elevated)] text-[var(--accent)]"
              }`}
            >
              {ch.num}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-semibold text-[var(--text)] truncate">{ch.title}</div>
              <div className="text-[11.5px] text-[var(--muted)] mono mt-0.5">
                chapter_{String(ch.num).padStart(2, "0")}.listen() · ~{mins} min
              </div>
            </div>
            <div className={`shrink-0 text-lg ${active ? "text-[var(--accent)]" : "text-[var(--muted)] group-hover:text-[var(--text)]"}`}>
              {active ? "▶" : "▷"}
            </div>
          </button>
        );
      })}
    </div>
  );
}
