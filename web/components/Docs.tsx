import { siteConfig } from "@/lib/site";
import { CopyButton, FaqAccordion } from "./DocsWidgets";

const REPO = siteConfig.repoUrl;

/** Exported for reuse: the landing page's format comparison + FAQPage JSON-LD
 *  are generated from these same rows, so markup and schema can never drift. */
export const FORMAT_GUIDE = [
  {
    name: "Animated GIF",
    badge: "Universal",
    best: "Sharing anywhere — chat, docs, issues. No codec needed.",
    note: "Largest files. Lower FPS/columns keeps them small.",
  },
  {
    name: "MP4 (H.264)",
    badge: "Compact",
    best: "Small video files for players and social posts.",
    note: "Needs a browser with WebCodecs + H.264 (usually Chrome/Edge). Silent.",
  },
  {
    name: "WebM (VP9)",
    badge: "Web-native",
    best: "Web-native size/quality trade-off.",
    note: "Captured in real time, so export takes about the clip length. Silent.",
  },
  {
    name: "PNG frame",
    badge: "Instant",
    best: "A single still — thumbnails, posters, avatars.",
    note: "Instant. Uses the frame currently shown in the preview.",
  },
  {
    name: "PNG sprite sheet",
    badge: "Game dev",
    best: "Animation frames for games, CSS, or further editing.",
    note: "First 64 frames in one image, left-to-right, 8 per row.",
  },
] as const;

const TIPS = [
  {
    num: "01",
    title: "Columns vs. file size",
    body: "More columns mean sharper ASCII but bigger, slower exports. 80–120 is a sweet spot; push to 180 for wide detail shots.",
  },
  {
    num: "02",
    title: "FPS vs. smoothness",
    body: "10–12 fps keeps GIFs lightweight. Raise toward 24–30 for silky motion, or drop to 6–8 for tiny looping embeds.",
  },
  {
    num: "03",
    title: "Invert dark scenes",
    body: "If your clip is dark-on-light, Invert flips the character ramp so bright highlights become dense glyphs.",
  },
  {
    num: "04",
    title: "Fill vs. Fit",
    body: "Fit letterboxes the full frame. Fill crops to cover the grid — great for portrait clips in landscape frames.",
  },
] as const;

const CLI_SNIPPETS = [
  {
    label: "Run in your terminal (Python CLI)",
    code: "python -m venv .venv\nsource .venv/bin/activate   # Windows: .venv\\Scripts\\activate\npip install -r requirements.txt\npython imissu.py path/to/clip.mp4",
  },
  {
    label: "Export with the CLI",
    code: 'python export.py out.gif path/to/clip.mp4 --width 100 --fps 10\npython export.py out.png path/to/photo.jpg --width 100\npython export.py out.gif --text "HELLO ASCII" --font-size 96',
  },
] as const;

const CAVEATS = [
  {
    title: "Video codec support",
    body: "Your browser must be able to decode the video — typically MP4 (H.264), WebM, and MOV. Unsupported codecs show a clear decode error instead of failing silently.",
  },
  {
    title: "Export requirements",
    body: "MP4 export uses WebCodecs + H.264 (mainly desktop Chrome/Edge). WebM uses MediaRecorder. GIF, PNG, and sprite sheet work in any modern browser.",
  },
  {
    title: "Images & text are stills",
    body: "Images (PNG, JPG, WebP) and text render as a single still frame: PNG and GIF export one frame, sprite sheets one tile, and MP4/WebM repeat the still into a 2-second clip at your selected FPS.",
  },
  {
    title: "Long or large videos",
    body: "Exports are capped at 1,200 frames to keep memory sane. Lower columns or FPS for long clips — rendering runs purely on your local CPU.",
  },
] as const;

export const FAQS = [
  {
    q: "Is my video uploaded anywhere?",
    a: "No. Decoding, rendering, and exporting all happen inside this browser tab. Closing it discards everything immediately.",
  },
  {
    q: "Which video files can I import?",
    a: "Whatever your browser can play — typically MP4 (H.264), WebM, and MOV. If a file shows a decode error, convert it to MP4/WebM and try again.",
  },
  {
    q: "Why is MP4 export unavailable?",
    a: "MP4 encoding needs WebCodecs with an H.264 encoder, which mainly desktop Chrome/Edge provide. Use GIF or WebM there — the error message will tell you clearly if a format is unavailable.",
  },
  {
    q: "Does the export include sound?",
    a: "Web exports are silent. For audio, use the companion terminal CLI's MP4 export (powered by ffmpeg) — see the CLI commands above.",
  },
  {
    q: "Can I turn an image or text into ASCII art?",
    a: "Yes — switch the studio to the Image or Text tab (or drop a PNG/JPG/WebP or a .txt file). Text is rendered as bold block letters and passed through the same engine. PNG/GIF export one still frame; MP4/WebM repeat it into a 2-second clip.",
  },
  {
    q: "What about very long videos?",
    a: "Exports are capped at 1,200 frames so they finish in reasonable time and memory. Sprite sheets capture the first 64 frames. Trim long clips before importing for best results.",
  },
] as const;

export function Docs() {
  return (
    <section id="docs" aria-labelledby="docs-heading" className="scroll-mt-24">
      <div className="studio-card rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">
              Docs &amp; help
            </p>
            <h2 id="docs-heading" className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Get the most from ASCII Gaze
            </h2>
            <p className="text-sm leading-6 text-zinc-400">
              Quick tuning tips, companion Python CLI commands, codec notes, and answers to common questions.
            </p>
          </div>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.67.41.36.77 1.09.77 2.2v3.27c0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub repo
          </a>
        </div>

        {/* Tuning tips */}
        <div className="mt-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">Tuning tips</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {TIPS.map((t) => (
              <div
                key={t.title}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/[0.15]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-cyan-400">{t.num}</span>
                  <h4 className="text-sm font-semibold text-zinc-100">{t.title}</h4>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-zinc-400">{t.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Terminal CLI snippets */}
        <div className="mt-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Prefer a terminal? Companion CLI
          </h3>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {CLI_SNIPPETS.map((s) => (
              <div key={s.label} className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#040507]">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    </span>
                    <p className="truncate font-mono text-xs text-zinc-400">{s.label}</p>
                  </div>
                  <CopyButton text={s.code} label={`Copy commands: ${s.label}`} />
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-cyan-100/90">{s.code}</pre>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            Full options:{" "}
            <a
              className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200"
              href={`${REPO}#usage`}
              target="_blank"
              rel="noreferrer"
            >
              Usage
            </a>{" "}
            ·{" "}
            <a
              className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200"
              href={`${REPO}#export`}
              target="_blank"
              rel="noreferrer"
            >
              Export
            </a>{" "}
            ·{" "}
            <a
              className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200"
              href={`${REPO}#requirements`}
              target="_blank"
              rel="noreferrer"
            >
              Requirements
            </a>
          </p>
        </div>

        {/* Caveats */}
        <div className="mt-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
            Good to know before you export
          </h3>
          <div className="mt-3 overflow-hidden rounded-2xl border border-amber-400/25 bg-amber-400/[0.04]">
            {CAVEATS.map((c, i) => (
              <div
                key={c.title}
                className={`flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:gap-5 ${
                  i > 0 ? "border-t border-amber-400/15" : ""
                }`}
              >
                <span className="shrink-0 font-mono text-xs font-semibold tracking-wider text-amber-200 sm:w-48">
                  {c.title}
                </span>
                <p className="text-sm leading-6 text-zinc-300">{c.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Semantic FAQ accordion */}
        <div className="mt-8">
          <FaqAccordion items={FAQS} />
        </div>
      </div>
    </section>
  );
}
