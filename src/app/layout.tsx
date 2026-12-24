import type { Metadata, Viewport } from "next";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { BASE_PATH } from "@/lib/basePath";

export const metadata: Metadata = {
  title: "C# to Python & AI — Listen",
  description:
    "Listen to 'C# to Python & AI' as an audiobook, read aloud by your phone's own voice. Free, offline-friendly, installable.",
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  icons: {
    icon: `${BASE_PATH}/icon.svg`,
    apple: `${BASE_PATH}/icon-192.png`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0e14",
};

// Runs before paint, straight in the HTML, so a returning visitor's saved
// theme applies immediately — no dark-then-light (or vice versa) flash.
const THEME_INIT_SCRIPT = `
  try {
    if (localStorage.getItem("gears2auto_theme") === "light") {
      document.documentElement.classList.add("theme-light");
    }
  } catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <GoogleAnalytics />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
