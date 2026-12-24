"use client";

/**
 * Small book-shaped brand mark for the header. Pure inline SVG (no external
 * image needed) so it always renders, themes with the CSS variables, and
 * costs nothing to load.
 */
export default function BookLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_0_6px_rgba(88,166,255,0.35)]"
    >
      {/* left page */}
      <path
        d="M24 10.5C20.2 8.3 14.8 7 9.5 7C8.1 7 7 8.1 7 9.5V35c5.6 0 11.4 1.2 15.4 3.6c.6.4 1.6.4 2.2 0C28.6 36.2 34.4 35 40 35"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* right page */}
      <path
        d="M24 10.5c3.8-2.2 9.2-3.5 14.5-3.5c1.4 0 2.5 1.1 2.5 2.5V35"
        stroke="var(--accent2)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* spine */}
      <path d="M24 10.5V38.6" stroke="var(--text)" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      {/* a little "gear" tooth cluster where C# meets Python, top-right of the book */}
      <circle cx="37" cy="14" r="3.1" stroke="var(--accent2)" strokeWidth="1.6" fill="var(--bg)" />
      <g stroke="var(--accent2)" strokeWidth="1.6" strokeLinecap="round">
        <path d="M37 9.6v1.6" />
        <path d="M37 16.8v1.6" />
        <path d="M32.6 14h1.6" />
        <path d="M39.8 14h1.6" />
      </g>
    </svg>
  );
}
