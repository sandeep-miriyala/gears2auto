"use client";

const SPEEDS = [0.8, 1, 1.25, 1.5];

export default function PlayerBar({
  title,
  chunkIndex,
  totalChunks,
  speaking,
  rate,
  onToggle,
  onPrevChapter,
  onNextChapter,
  onBack,
  onForward,
  onRateChange,
  disabled,
}: {
  title: string;
  chunkIndex: number;
  totalChunks: number;
  speaking: boolean;
  rate: number;
  onToggle: () => void;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  onBack: () => void;
  onForward: () => void;
  onRateChange: (r: number) => void;
  disabled?: boolean;
}) {
  const pct = totalChunks ? Math.round((chunkIndex / totalChunks) * 100) : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between text-[12px] mb-1.5">
          <span className="mono text-[var(--muted)] truncate pr-3">{title}</span>
          <span className="mono text-[var(--muted)] shrink-0">
            {totalChunks ? `${chunkIndex + 1}/${totalChunks}` : ""}
          </span>
        </div>
        <div className="h-1 rounded-full bg-[var(--border)] overflow-hidden mb-3">
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex items-center justify-center gap-5 sm:gap-6">
          <IconButton label="Previous chapter" onClick={onPrevChapter} disabled={disabled}>
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </IconButton>
          <IconButton label="Back 15s" onClick={onBack} disabled={disabled} stroke>
            <path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6" />
          </IconButton>
          <button
            onClick={onToggle}
            disabled={disabled}
            aria-label="Play or pause"
            className="w-14 h-14 rounded-full bg-[var(--accent)] text-[#06111f] flex items-center justify-center disabled:opacity-40 shadow-lg shadow-[var(--accent)]/20"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              {speaking ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
            </svg>
          </button>
          <IconButton label="Forward 15s" onClick={onForward} disabled={disabled} stroke>
            <path d="M12 5V1l5 5-5 5V7a6 6 0 1 0 6 6" />
          </IconButton>
          <IconButton label="Next chapter" onClick={onNextChapter} disabled={disabled}>
            <path d="M16 6h2v12h-2zM6 6v12l8.5-6z" />
          </IconButton>
        </div>
        <div className="flex items-center justify-center gap-2 mt-3">
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onRateChange(s)}
              className={`mono text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                rate === s
                  ? "bg-[var(--accent)] text-[#06111f] border-[var(--accent)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
  stroke,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  stroke?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="text-[var(--text)] disabled:opacity-30 hover:text-[var(--accent)] transition-colors"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill={stroke ? "none" : "currentColor"}
        stroke={stroke ? "currentColor" : undefined}
        strokeWidth={stroke ? 2 : undefined}
      >
        {children}
      </svg>
    </button>
  );
}
