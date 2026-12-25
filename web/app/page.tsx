import { Studio } from "@/components/Studio";
import { Docs } from "@/components/Docs";

const STEPS = [
  { n: "01", title: "Import", body: "Drag a video in, browse, or start from the bundled sample." },
  { n: "02", title: "Tune", body: "Dial in columns, FPS, character ramp, colour and fill — preview updates live." },
  { n: "03", title: "Export", body: "Render to GIF, MP4, WebM, PNG or a sprite sheet and download instantly." },
] as const;

const OUTPUTS = ["GIF", "MP4", "WebM", "PNG"] as const;

export default function Home() {
  return (
    <main className="relative min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="animate-rise overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-950/50 shadow-2xl shadow-black/30 backdrop-blur">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-500 bg-[length:200%_100%] [animation:shimmer_3s_linear_infinite]"
          />
          <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 [animation:caret-blink_1.6s_ease-in-out_infinite]" />
                ASCII Gaze Studio
              </p>
              <h1 className="font-mono text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
                Turn video into{" "}
                <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
                  ASCII art
                </span>
                .
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
                Import a video, preview the ASCII render live, tune density and style, then export a downloadable GIF,
                MP4, WebM, PNG frame, or sprite sheet. Everything runs locally in your browser — no uploads.
              </p>
              <nav className="flex flex-wrap gap-2 pt-1" aria-label="Site sections">
                <a
                  href="#docs"
                  className="rounded-full bg-cyan-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition hover:-translate-y-px hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  Read the docs
                </a>
                <a
                  href="https://github.com/GlobalTechInfo/ascii-gaze"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-zinc-700 bg-zinc-900/70 px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:-translate-y-px hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  GitHub ↗
                </a>
              </nav>
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Supported output formats">
                {OUTPUTS.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-zinc-700/80 bg-zinc-900/70 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-zinc-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:min-w-[340px]">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700 hover:bg-zinc-900">
                <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Processing</p>
                <p className="mt-2 font-medium text-zinc-100">Client-side</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700 hover:bg-zinc-900">
                <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Privacy</p>
                <p className="mt-2 font-medium text-zinc-100">No upload</p>
              </div>
              <div className="col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700 hover:bg-zinc-900 sm:col-span-1">
                <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Deploy</p>
                <p className="mt-2 font-medium text-zinc-100">Vercel-ready</p>
              </div>
            </div>
          </div>
        </header>

        <ol className="grid gap-3 sm:grid-cols-3" aria-label="How it works">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              className="animate-rise group rounded-2xl border border-zinc-800/80 bg-zinc-950/40 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-cyan-500/30 hover:bg-zinc-900/60"
              style={{ animationDelay: `${120 + i * 90}ms` }}
            >
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-400/90 transition group-hover:text-cyan-300">
                {s.n} — {s.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="animate-rise" style={{ animationDelay: "380ms" }}>
          <Studio />
        </div>

        <Docs />

        <footer className="flex flex-col gap-2 border-t border-zinc-800/80 pt-4 text-xs leading-5 text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Decoding and rendering happen on-device. MP4 export needs browser WebCodecs + H.264; WebM needs
            MediaRecorder. GIF, PNG and sprite export work broadly.
          </p>
          <p className="shrink-0">
            <a
              href="#docs"
              className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200"
            >
              Docs
            </a>
            {" · "}
            <a
              href="https://github.com/GlobalTechInfo/ascii-gaze"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200"
            >
              ascii-gaze on GitHub
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
