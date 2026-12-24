"use client";

import { useEffect, useState } from "react";

/**
 * Floating "back to top" control. Hidden until the page is scrolled down a
 * bit, sits just above the sticky player bar so the two never overlap.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 420);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-24 right-4 z-30 w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur text-[var(--accent)] shadow-lg flex items-center justify-center text-lg hover:brightness-110 active:scale-95 transition"
    >
      ↑
    </button>
  );
}
