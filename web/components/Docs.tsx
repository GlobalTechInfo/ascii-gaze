"use client";

import { useState } from "react";

const REPO = "https://github.com/GlobalTechInfo/ascii-gaze";

const FORMAT_GUIDE = [
  {
    name: "Animated GIF",
    best: "Sharing anywhere — chat, docs, issues. No codec needed.",
    note: "Largest files. Lower FPS/columns keeps them small.",
  },
  {
    name: "MP4 (H.264)",
    best: "Small video files for players and social posts.",
    note: "Needs a browser with WebCodecs + H.264 (usually Chrome/Edge). Silent.",
  },
  {
    name: "WebM (VP9)",
    best: "Web-native size/quality trade-off.",
    note: "Captured in real time, so export takes about the clip length. Silent.",
  },
  {
    name: "PNG frame",
    best: "A single still — thumbnails, posters, avatars.",
    note: "Instant. Uses the frame currently shown in the preview.",
  },
  {
    name: "PNG sprite sheet",
    best: "Animation frames for games, CSS, or further editing.",
    note: "First 64 frames in one image, left-to-right, 8 per row.",
  },
] as const;

const TIPS = [
  {
    title: "Columns vs. file size",
    body: "More columns = sharper ASCII but bigger, slower exports. 80 is a good default; try 120+ for wide detail shots.",
  },
  {
    title: "FPS vs. smoothness",
    body: "12 fps keeps GIFs light. Raise toward 20–24 for smooth motion, lower to 6–8 for tiny looping GIFs.",
  },
  {
    title: "Invert dark scenes",
    body: "If your clip is mostly dark-on-light, Invert flips the ramp so bright areas read as dense characters.",
  },
  {
    title: "Fill vs. Fit",
    body: "Fit letterboxes the whole frame. Fill crops to cover the grid — better for portrait clips in landscape previews.",
  },
] as const;

const CLI_SNIPPETS = [
  {
    label: "Run in your terminal (Python CLI)",
    code: "python -m venv .venv\nsource .venv/bin/activate   # Windows: .venv\\Scripts\\activate\npip install -r requirements.txt\npython imissu.py path/to/clip.mp4",
  },
  {
    label: "Export with the CLI",
    code: "python export.py out.gif path/to/clip.mp4 --width 100 --fps 10\npython export.py out.mp4 path/to/clip.mp4 --fill --mono",
  },
] as const;

const CAVEATS = [
  {
    title: "Video codec support",
    body: "Your browser has to be able to decode the video — typically MP4 (H.264), WebM and MOV. Anything else shows a clear decode error in the studio instead of a silent failure.",
  },
  {
    title: "Which exports need what",
    body: "MP4 export needs WebCodecs + an H.264 encoder (mainly desktop Chrome/Edge). WebM needs MediaRecorder. GIF, PNG and sprite export work in any modern browser. When a format is unavailable you get a friendly error — never a broken button.",
  },
  {
    title: "Long or large videos",
    body: "Exports are capped at 1200 frames. At the 180-column / 30 fps defaults, very long or large videos take a while — that's CPU time in your own browser, not a server limit. Lower columns or FPS for big clips.",
  },
] as const;

const FAQS = [
  {
    q: "Is my video uploaded anywhere?",
    a: "No. Decoding, rendering and exporting all happen in this browser tab. Closing it discards everything.",
  },
  {
    q: "Which video files can I import?",
    a: "Whatever your browser can play — typically MP4 (H.264), WebM and MOV. If a file shows a decode error, convert it to MP4/WebM and try again.",
  },
  {
    q: "Why is MP4 export unavailable?",
    a: "MP4 encoding needs WebCodecs with an H.264 encoder, which mainly desktop Chrome/Edge provide. Use GIF or WebM there — the error message will tell you when a format is unavailable.",
  },
  {
    q: "Does the export include sound?",
    a: "Web exports are silent. For sound, use the terminal CLI's MP4 export (it uses ffmpeg) — see the CLI commands above.",
  },
  {
    q: "What about very long videos?",
    a: "Exports are capped at 1200 frames so they finish in reasonable time/memory. Sprite sheets use the first 64 frames. Trim long clips before importing for best results.",
  },
] as const;

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-700">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-zinc-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        {q}
        <span
          aria-hidden="true"
          className={`shrink-0 text-zinc-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          ⌄
        </span>
      </button>
      {open && <p className="animate-pop border-t border-zinc-800 px-4 py-3 text-sm leading-6 text-zinc-400">{a}</p>}
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

export function Docs() {
  return (
    <section
      id="docs"
      aria-labelledby="docs-heading"
      className="animate-rise scroll-mt-8"
      style={{ animationDelay: "520ms" }}
    >
      <div className="rounded-3xl border border-zinc-800/80 bg-zinc-950/50 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400/90">
              Docs & help
            </p>
            <h2 id="docs-heading" className="text-2xl font-bold tracking-tight text-zinc-50">
              Get the most from ASCII Gaze
            </h2>
            <p className="text-sm leading-6 text-zinc-400">
              Format guide, tuning tips, common questions, and the companion terminal app. The web studio renders the
              same algorithm as the CLI — no uploads, ever.
            </p>
          </div>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:-translate-y-px hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.67.41.36.77 1.09.77 2.2v3.27c0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub repo
          </a>
        </div>

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-zinc-300">
          Which format should I pick?
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FORMAT_GUIDE.map((f) => (
            <article
              key={f.name}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-500/30"
            >
              <h4 className="text-sm font-semibold text-zinc-100">{f.name}</h4>
              <p className="mt-1.5 text-sm leading-6 text-zinc-300">{f.best}</p>
              <p className="mt-2 text-xs leading-5 text-zinc-500">{f.note}</p>
            </article>
          ))}
          <article className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40">
            <h4 className="text-sm font-semibold text-cyan-100">Not sure?</h4>
            <p className="mt-1.5 text-sm leading-6 text-zinc-300">
              Start with GIF to share it anywhere, then try MP4 if you need a smaller video file.
            </p>
          </article>
        </div>

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-zinc-300">Tuning tips</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {TIPS.map((t) => (
            <div
              key={t.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 transition hover:border-zinc-700"
            >
              <h4 className="text-sm font-medium text-zinc-100">{t.title}</h4>
              <p className="mt-1 text-sm leading-6 text-zinc-400">{t.body}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-zinc-300">
          Prefer a terminal? CLI commands
        </h3>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {CLI_SNIPPETS.map((s) => (
            <div key={s.label} className="overflow-hidden rounded-2xl border border-zinc-800 bg-black/60">
              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-2.5">
                <p className="text-xs font-medium text-zinc-300">{s.label}</p>
                <CopyButton text={s.code} label={`Copy commands: ${s.label}`} />
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-zinc-300">{s.code}</pre>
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

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-amber-300">
          Good to know before you export
        </h3>
        <div className="mt-3 overflow-hidden rounded-2xl border border-amber-500/30 bg-amber-500/5">
          {CAVEATS.map((c, i) => (
            <div
              key={c.title}
              className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4 ${i > 0 ? "border-t border-amber-500/20" : ""}`}
            >
              <span className="shrink-0 font-mono text-xs font-semibold tracking-wider text-amber-300 sm:w-56">
                {c.title}
              </span>
              <p className="text-sm leading-6 text-zinc-300">{c.body}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-zinc-300">FAQ</h3>
        <div className="mt-3 space-y-2">
          {FAQS.map((f) => (
            <Faq key={f.q} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  );
}
