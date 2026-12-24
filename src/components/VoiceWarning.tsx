"use client";

export default function VoiceWarning({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[#ffb4ac] text-[12.5px] px-4 py-3 mb-4">
      No reading voice was found on this device/browser. Try opening this page in Chrome (Android) or Safari
      (iPhone), or check that a text-to-speech voice is installed in your phone&apos;s Settings.
    </div>
  );
}
