# gears2auto — C# to Python & AI, the audiobook edition

A Next.js + Three.js + TanStack Query app that reads the book *"C# to Python & AI"*
aloud using the visitor's own phone/browser voice (the Web Speech API). Built as a
static site, auto-deployed to GitHub Pages by GitHub Actions on every push.

**What makes this feel different from a plain web page:**
- A short animated intro — a low-poly car "shifts gears" past spinning gear icons
  while a terminal-style caption types itself out (`manual_coding → ai_coding`), a
  nod to the book's own theme of moving from manual C# work to AI-assisted Python.
- A dark, code-editor-inspired look throughout (monospace labels, terminal-green
  accents) instead of a plain document-reader page — it's meant to feel like a
  coding/AI tool, not a PDF viewer.
- Same listening features as before: chapter-by-chapter playback, resumes where
  you left off, speed control, skip ±15s, installable as an app, works with code
  blocks skipped from narration.

## Stack

| Piece | Why |
|---|---|
| **Next.js** (App Router, static export) | Structure, routing, build pipeline |
| **Three.js** + **@react-three/fiber** | The car/gears intro animation |
| **@tanstack/react-query** | Fetches & caches the chapter manifest and chapter text |
| **Tailwind CSS v4** | Styling |
| **Web Speech API** (`speechSynthesis`) | The actual "reading aloud" — built into the browser, free, no backend |
| **GitHub Actions** | Builds and deploys to GitHub Pages automatically on every push to `main` |

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to GitHub Pages (already wired up)

1. Create a GitHub repo named **`gears2auto`** under your account (public).
2. Push this whole folder to it:
   ```bash
   git init
   git add .
   git commit -m "Audiobook reader: C# to Python & AI"
   git branch -M main
   git remote add origin https://github.com/sandeep-miriyala/gears2auto.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**, and under *Source* choose **"GitHub Actions"**
   (not "Deploy from a branch" — the workflow in `.github/workflows/deploy.yml`
   handles the build itself).
4. Push again (or re-run the workflow from the **Actions** tab) and the site builds
   and deploys automatically. Your link:
   `https://sandeep-miriyala.github.io/gears2auto/`

The workflow sets `NEXT_PUBLIC_BASE_PATH` to `/<repo-name>` automatically from the
repository's own name — so if you ever rename the repo, the build adjusts itself,
nothing to edit by hand.

## Editing chapter content

Each chapter's narration script lives in `public/chapters/chNN.txt` (plain text,
code blocks already stripped out with a short spoken note in their place). Edit any
file directly — no rebuild step needed locally beyond `npm run dev`; on GitHub,
just commit and push, and the Action redeploys it.

## Google Analytics

Already connected — `src/components/GoogleAnalytics.tsx` has `sandeep-miriyala`'s
GA4 Measurement ID (`G-L5X9D9MV6Z`, property "Gears2Auto") baked in as the
default. Nothing to configure; every visit to the deployed site is tracked.

If you ever want to point this at a *different* GA4 property (e.g. reusing this
project for another site), you don't have to edit the code — set a GitHub Actions
repo **Variable** named `NEXT_PUBLIC_GA_ID` (Settings → Secrets and variables →
Actions → Variables tab) with the new `G-...` ID, and it overrides the built-in
default on the next deploy. For local testing of a different ID, copy
`.env.local.example` to `.env.local` and set it there instead (git-ignored, never
committed).

## Notes and limitations

- **Voice quality depends on the visitor's device** — it uses whatever TTS voice
  is already on their phone (Google's voices on Android Chrome, Siri's on iPhone
  Safari). A banner warns the visitor if their browser/device has no voice at all.
- **Code examples are intentionally skipped** in narration; each skipped block has
  a short spoken note pointing back to the PDF.
- **Background/lock-screen playback**: most phone browsers pause speech synthesis
  when the screen locks or the tab is backgrounded. This build is for listening
  with the screen on, like a podcast app in the foreground. True background/
  lock-screen playback would need the Media Session API or pre-generated audio
  files — a bigger follow-up if you want it.
- **The car/gears intro** plays once per browser tab session (uses
  `sessionStorage`), with a "Skip →" button always available.
