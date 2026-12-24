"use client";

import { useEffect, useState } from "react";

const KEY = "gears2auto_theme";

export default function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    // Deferred a tick: mirrors a componentDidMount-style hydration-safe read
    // (server/initial render can't know the saved theme class).
    queueMicrotask(() => setIsLight(document.documentElement.classList.contains("theme-light")));
  }, []);

  function toggle() {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.classList.toggle("theme-light", next);
    try {
      localStorage.setItem(KEY, next ? "light" : "dark");
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark/light mode"
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className="text-xs sm:text-[13px] font-semibold rounded-lg border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--panel-hover)] text-[var(--text)] px-3 py-2 flex items-center gap-1.5 transition-colors"
    >
      <span>{isLight ? "☀️" : "🌙"}</span> {isLight ? "Light" : "Dark"}
    </button>
  );
}
