"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChapterList from "@/components/ChapterList";
import PlayerBar from "@/components/PlayerBar";
import VoiceWarning from "@/components/VoiceWarning";
import BackToTop from "@/components/BackToTop";
import { useChapters, useChapterText } from "@/hooks/useChapters";
import { useSpeechPlayer } from "@/hooks/useSpeechPlayer";
import { useProgress } from "@/hooks/useProgress";
import { withBasePath } from "@/lib/basePath";
import type { ChapterMeta } from "@/lib/types";

const CarGearIntro = dynamic(() => import("@/components/three/CarGearIntro"), { ssr: false });

const REPO_URL = "https://github.com/sandeep-miriyala/gears2auto";
const INTRO_SEEN_KEY = "gears2auto_intro_seen";

export default function Home() {
  const [showIntro, setShowIntro] = useState(false);
  const [introChecked, setIntroChecked] = useState(false);
  const { progress, update: updateProgress } = useProgress();
  const [currentNum, setCurrentNum] = useState<number | null>(null);
  const [initialChunkForLoad, setInitialChunkForLoad] = useState(0);

  const chaptersQuery = useChapters();
  const chapters = useMemo(() => chaptersQuery.data ?? [], [chaptersQuery.data]);

  const currentChapter: ChapterMeta | undefined = chapters.find((c) => c.num === currentNum);
  const textQuery = useChapterText(currentChapter);

  useEffect(() => {
    const seen = typeof window !== "undefined" && sessionStorage.getItem(INTRO_SEEN_KEY);
    queueMicrotask(() => {
      if (!seen) setShowIntro(true);
      setIntroChecked(true);
    });
  }, []);

  // Resume last session once chapters are loaded
  useEffect(() => {
    if (progress && chapters.length && currentNum === null) {
      const exists = chapters.some((c) => c.num === progress.chapter);
      if (exists) {
        queueMicrotask(() => {
          setCurrentNum(progress.chapter);
          setInitialChunkForLoad(progress.chunk);
        });
      }
    }
  }, [progress, chapters, currentNum]);

  function dismissIntro() {
    setShowIntro(false);
    if (typeof window !== "undefined") sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  }

  function selectChapter(ch: ChapterMeta, resumeChunk = 0) {
    setCurrentNum(ch.num);
    setInitialChunkForLoad(resumeChunk);
  }

  function goRelative(offset: number) {
    if (currentNum === null || !chapters.length) return;
    const idx = chapters.findIndex((c) => c.num === currentNum);
    const next = chapters[idx + offset];
    if (next) selectChapter(next, 0);
  }

  const player = useSpeechPlayer({
    text: textQuery.data,
    initialChunk: initialChunkForLoad,
    initialRate: progress?.rate ?? 1,
    onChunkChange: (idx) => {
      if (currentNum !== null) updateProgress({ chapter: currentNum, chunk: idx, rate: player.rate });
    },
    onChapterEnd: () => goRelative(1),
  });

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(withBasePath("/sw.js")).catch(() => {});
    }
  }, []);

  function handlePlayFromList(ch: ChapterMeta) {
    if (ch.num === currentNum) {
      player.toggle();
    } else {
      selectChapter(ch, 0);
    }
  }

  const loadingChapter = !!currentChapter && textQuery.isLoading;

  return (
    <div className="min-h-screen pb-44">
      {introChecked && showIntro && <CarGearIntro onDone={dismissIntro} />}

      <Header repoUrl={REPO_URL} />

      <main className="max-w-2xl mx-auto px-4 py-5">
        <VoiceWarning show={player.supported === false || player.noVoice} />

        <div className="flex items-center justify-between mb-3">
          <span className="mono text-[11px] uppercase tracking-wide text-[var(--muted)]">
            19 chapters · tap to play
          </span>
          {chaptersQuery.isLoading && <span className="mono text-[11px] text-[var(--muted)]">loading…</span>}
        </div>

        {chaptersQuery.isError && (
          <div className="text-sm text-[var(--danger)]">Could not load the chapter list. Try reloading the page.</div>
        )}

        <ChapterList chapters={chapters} currentNum={currentNum} onSelect={handlePlayFromList} />

        <p className="text-[11.5px] text-[var(--muted)] text-center mt-6 leading-relaxed max-w-sm mx-auto">
          Narration uses your phone&apos;s own built-in voice — the same engine behind Google Assistant on Android, or
          Siri&apos;s voices on iPhone. Nothing is uploaded, nothing costs anything. Code examples are skipped in
          audio; open the downloaded PDF alongside for those.
        </p>
      </main>

      <Footer repoUrl={REPO_URL} />

      <BackToTop />

      <PlayerBar
        title={
          currentChapter
            ? `Chapter ${currentChapter.num} — ${currentChapter.title}`
            : "Select a chapter to begin"
        }
        chunkIndex={player.chunkIndex}
        totalChunks={player.chunks.length}
        speaking={player.speaking}
        rate={player.rate}
        onToggle={player.toggle}
        onPrevChapter={() => goRelative(-1)}
        onNextChapter={() => goRelative(1)}
        onBack={player.skipBack}
        onForward={player.skipForward}
        onRateChange={player.changeRate}
        disabled={!currentChapter || loadingChapter}
      />
    </div>
  );
}
