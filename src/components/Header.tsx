"use client";

import dynamic from "next/dynamic";
import InstallButton from "./InstallButton";
import ThemeToggle from "./ThemeToggle";
import BookLogo from "./BookLogo";
import { withBasePath } from "@/lib/basePath";

const CarGearAmbient = dynamic(() => import("./three/CarGearIntro").then((m) => m.CarGearAmbient), {
  ssr: false,
});

export default function Header({ repoUrl }: { repoUrl: string }) {
  return (
    <header className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-b from-[#0d1420] to-[var(--bg)]">
      <div className="absolute inset-0 pointer-events-none">
        <CarGearAmbient />
      </div>
      <div className="relative px-5 pt-7 pb-5 max-w-2xl mx-auto">
        <div className="mono text-[11px] text-[var(--accent2)] mb-2">$ now_playing --book=&quot;csharp_to_python_ai&quot;</div>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 text-left -ml-0.5 group"
          aria-label="Back to top"
        >
          <BookLogo />
          <h1 className="text-[20px] sm:text-[22px] font-bold text-[var(--text)] leading-tight group-hover:text-[var(--accent)] transition-colors">
            C# to Python &amp; AI
          </h1>
        </button>
        <p className="text-[13px] text-[var(--muted)] mt-1.5 max-w-md">
          Shifting gears from Enterprise .NET to Production GenAI — listen with headphones, like a podcast.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <a
            href={withBasePath("/book.pdf")}
            download
            className="text-xs sm:text-[13px] font-semibold rounded-lg border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--panel-hover)] px-3 py-2 flex items-center gap-1.5"
          >
            ⬇ Download PDF
          </a>
          <a
            href={`${repoUrl}/stargazers`}
            target="_blank"
            rel="noopener"
            className="text-xs sm:text-[13px] font-semibold rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)] hover:brightness-110 px-3 py-2 flex items-center gap-1.5"
          >
            ⭐ Star on GitHub
          </a>
          <InstallButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
