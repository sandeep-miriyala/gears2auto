"use client";

import { useEffect, useRef, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallButton() {
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      deferredRef.current = e as BeforeInstallPromptEvent;
      setCanPrompt(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const isStandalone = () =>
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

  const isIOS = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  async function install() {
    if (isStandalone()) {
      alert("This app is already installed on your Home Screen.");
      return;
    }
    if (deferredRef.current) {
      deferredRef.current.prompt();
      await deferredRef.current.userChoice;
      deferredRef.current = null;
      setCanPrompt(false);
      return;
    }
    if (isIOS()) {
      alert('To install: tap the Share button in Safari (square with an arrow up), then choose "Add to Home Screen".');
      return;
    }
    alert('To install: open your browser menu and choose "Add to Home screen" or "Install app". If it isn\'t there, try Chrome.');
  }

  return (
    <button
      onClick={install}
      className="text-xs sm:text-[13px] font-semibold rounded-lg border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--panel-hover)] text-[var(--text)] px-3 py-2 flex items-center gap-1.5 transition-colors"
      title={canPrompt ? "Install this app" : "Add to Home Screen"}
    >
      <span>📲</span> Install App
    </button>
  );
}
