"use client";

export default function Footer({ repoUrl }: { repoUrl: string }) {
  return (
    <footer className="border-t border-[var(--border)] mt-8">
      <div className="max-w-2xl mx-auto px-5 py-6 text-center">
        <p className="text-[12.5px] text-[var(--muted)] leading-relaxed">
          Created and written by <span className="text-[var(--text)] font-semibold">Sandeep Miriyala</span> in
          his free time.
        </p>
        <p className="text-[11px] text-[var(--muted)] mt-2 max-w-sm mx-auto leading-relaxed">
          Disclaimer: this is a personal, independent project. It does not belong to, and was not made for, any
          employer or client of the author, past or present. It is not for sale and is shared freely, as-is.
        </p>
        <a
          href={`${repoUrl}/stargazers`}
          target="_blank"
          rel="noopener"
          className="inline-block mt-3 text-[12px] font-semibold text-[var(--accent)] hover:underline"
        >
          ⭐ If this was useful, star it on GitHub
        </a>
      </div>
    </footer>
  );
}
