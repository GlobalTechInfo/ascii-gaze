import { Studio } from "@/components/Studio";
import { Docs, FAQS, FORMAT_GUIDE } from "@/components/Docs";
import { siteConfig } from "@/lib/site";

const REPO = siteConfig.repoUrl;

const NAV = [
  { label: "Studio", href: "#studio" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Formats", href: "#formats" },
  { label: "Docs & FAQ", href: "#docs" },
] as const;

const STATS = [
  { value: "5", label: "export formats" },
  { value: "0", label: "bytes uploaded" },
  { value: "180", label: "default columns" },
  { value: "100%", label: "client-side" },
] as const;

const FEATURES = [
  {
    title: "Private by design",
    body: "Your video never leaves the device. Decoding, ASCII rendering and encoding all run locally in the browser tab — close it and everything is gone.",
    icon: <path d="M12 3l7 2.5v5c0 4.6-3 7.8-7 9.5-4-1.7-7-4.9-7-9.5v-5L12 3z" strokeLinejoin="round" />,
  },
  {
    title: "Live preview",
    body: "Watch the ASCII render update in real time as you tune the look, with the source video alongside for side-by-side comparison.",
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M2.5 12S6 4.5 12 4.5 21.5 12 21.5 12 18 19.5 12 19.5 2.5 12 2.5 12z" strokeLinejoin="round" />
      </>
    ),
  },
  {
    title: "Five export formats",
    body: "Animated GIF, MP4 (H.264), WebM, a PNG still frame, or a PNG sprite sheet for games and further editing.",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4" />
      </>
    ),
  },
  {
    title: "Fine-grained controls",
    body: "Columns, frame rate, detail scale, character ramp (presets or your own), plus colour, invert and fill toggles.",
    icon: <path d="M4 8h10M18 8h2M4 16h4M12 16h8" strokeLinecap="round" />,
  },
  {
    title: "No sign-up, no install",
    body: "Open the page, drop in a clip, export. There is no account, no queue and no server-side processing to wait for.",
    icon: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Open source",
    body: "The web studio shares its rendering algorithm with the companion terminal CLI. Source, issues and CLI docs live on GitHub.",
    icon: <path d="M9 8l-4 4 4 4M15 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />,
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Import a video",
    body: "Drag and drop a clip, browse for one, or start instantly with the bundled sample — MP4, WebM and MOV play in most browsers.",
  },
  {
    n: "02",
    title: "Tune the ASCII look",
    body: "Dial in columns and FPS, pick a character ramp, toggle colour or invert, and switch between fit and fill. The preview updates live.",
  },
  {
    n: "03",
    title: "Export & download",
    body: "Render to GIF, MP4, WebM, PNG or a sprite sheet and download it right away. Rendering is capped at 1200 frames so exports stay fast.",
  },
] as const;

function GithubMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.67.41.36.77 1.09.77 2.2v3.27c0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Home() {
  return (
    <>
      <header
        data-site-header
        className="sticky top-0 z-40 border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            aria-label="ASCII Gaze — home"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 font-mono text-lg font-bold text-cyan-300"
            >
              @
            </span>
            <span className="text-base font-semibold tracking-tight text-zinc-50">
              ASCII<span className="text-cyan-300">&nbsp;Gaze</span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 text-sm text-zinc-400 transition hover:bg-zinc-800/70 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/70 px-3.5 py-1.5 text-sm font-medium text-zinc-200 transition hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              <GithubMark />
              <span className="hidden sm:inline">GitHub</span>
            </a>
            <a
              href="#studio"
              className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400 px-4 py-1.5 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Open studio
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        {/* Hero */}
        <section aria-labelledby="hero-heading" className="mx-auto max-w-3xl text-center">
          <div className="animate-rise flex flex-col items-center space-y-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 [animation:caret-blink_1.6s_ease-in-out_infinite]" />
              Free · Private · No sign-up
            </p>
            <h1
              id="hero-heading"
              className="text-4xl font-bold leading-[1.08] tracking-tight text-zinc-50 sm:text-5xl xl:text-6xl"
            >
              Turn video into{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">ASCII art</span>
              , right in your browser.
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              Drop in a clip, watch the ASCII render update live as you tune density and style, then export a GIF, MP4,
              WebM, PNG frame or sprite sheet. Everything runs on your device — your video is never uploaded.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <a
                href="#studio"
                className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-px hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                Start converting — it’s free
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/70 px-6 py-3 text-sm font-medium text-zinc-200 transition hover:-translate-y-px hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                How it works
              </a>
            </div>
            <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-4 border-t border-zinc-800/80 pt-6 text-center sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dd className="font-mono text-2xl font-bold tabular-nums text-zinc-50">{s.value}</dd>
                  <dt className="mt-1 text-xs uppercase tracking-[0.14em] text-zinc-500">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Studio */}
        <section id="studio" aria-labelledby="studio-heading" className="mt-20 scroll-mt-24 lg:mt-28">
          <div className="mb-6 max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400/90">The studio</p>
            <h2 id="studio-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
              ASCII video studio
            </h2>
            <p className="text-sm leading-6 text-zinc-400 sm:text-base">
              A bundled sample loads automatically. Use <span className="font-medium text-zinc-200">Use sample</span> to
              reload it, or drop in your own MP4, WebM or MOV clip.
            </p>
          </div>
          <div className="animate-rise" style={{ animationDelay: "200ms" }}>
            <Studio />
          </div>
        </section>

        {/* Features */}
        <section id="features" aria-labelledby="features-heading" className="mt-20 scroll-mt-24 lg:mt-28">
          <div className="mb-8 max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400/90">Features</p>
            <h2 id="features-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
              A proper video-to-ASCII tool, not a toy
            </h2>
            <p className="text-sm leading-6 text-zinc-400 sm:text-base">
              The same rendering algorithm powers the terminal CLI — here it runs instantly, privately and for free in
              any modern browser.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li
                key={f.title}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-500/30 hover:bg-zinc-900/60"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    {f.icon}
                  </svg>
                </span>
                <h3 className="mt-4 text-base font-semibold text-zinc-50">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="mt-20 scroll-mt-24 lg:mt-28">
          <div className="mb-8 max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400/90">
              How it works
            </p>
            <h2 id="how-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
              Three steps, about ten seconds
            </h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="relative rounded-2xl border border-zinc-800 bg-zinc-950/50 p-6">
                <p aria-hidden="true" className="font-mono text-sm font-bold tracking-[0.2em] text-cyan-400">
                  {s.n}
                </p>
                <h3 className="mt-3 text-lg font-semibold text-zinc-50">
                  <span className="sr-only">Step {s.n}: </span>
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Formats */}
        <section id="formats" aria-labelledby="formats-heading" className="mt-20 scroll-mt-24 lg:mt-28">
          <div className="mb-8 max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400/90">
              Export formats
            </p>
            <h2 id="formats-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
              Pick the format that fits the job
            </h2>
            <p className="text-sm leading-6 text-zinc-400 sm:text-base">
              Every format renders from the same live preview settings. If your browser lacks a codec, the studio says
              so instead of failing silently.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/50">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Comparison of ASCII Gaze export formats, best uses and requirements</caption>
              <thead>
                <tr className="border-b border-zinc-800 text-xs uppercase tracking-[0.14em] text-zinc-500">
                  <th scope="col" className="px-5 py-4 font-medium">
                    Format
                  </th>
                  <th scope="col" className="px-5 py-4 font-medium">
                    Best for
                  </th>
                  <th scope="col" className="px-5 py-4 font-medium">
                    Good to know
                  </th>
                </tr>
              </thead>
              <tbody>
                {FORMAT_GUIDE.map((f) => (
                  <tr key={f.name} className="border-b border-zinc-800/60 last:border-0">
                    <th scope="row" className="px-5 py-4 align-top font-semibold text-zinc-100">
                      {f.name}
                    </th>
                    <td className="px-5 py-4 align-top leading-6 text-zinc-300">{f.best}</td>
                    <td className="px-5 py-4 align-top leading-6 text-zinc-500">{f.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Docs (format guide, tips, CLI, FAQ) */}
        <div className="mt-20 lg:mt-28">
          <Docs />
        </div>

        {/* Final CTA */}
        <section
          aria-labelledby="cta-heading"
          className="mt-20 overflow-hidden rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/15 via-zinc-950 to-zinc-950 p-8 text-center sm:p-12 lg:mt-28"
        >
          <h2 id="cta-heading" className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-zinc-50">
            Ready to turn a clip into ASCII?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
            Load the sample or drop in your own video. It takes seconds, costs nothing, and nothing leaves your browser.
          </p>
          <a
            href="#studio"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cyan-400 px-7 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-px hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            Open the studio
            <span aria-hidden="true">→</span>
          </a>
        </section>
      </main>

      <footer data-site-footer className="border-t border-zinc-800/80 bg-zinc-950/60">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div className="space-y-3">
            <p className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 font-mono text-lg font-bold text-cyan-300"
              >
                @
              </span>
              <span className="font-semibold tracking-tight text-zinc-50">
                ASCII<span className="text-cyan-300">&nbsp;Gaze</span>
              </span>
            </p>
            <p className="max-w-sm text-sm leading-6 text-zinc-500">
              A free, private, client-side ASCII video studio. Decode, render and export in your browser — no uploads,
              ever.
            </p>
          </div>
          <nav aria-label="Product">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 rounded"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Resources">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-zinc-400 transition hover:text-cyan-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  <GithubMark className="h-3.5 w-3.5" /> Source code on GitHub
                </a>
              </li>
              <li>
                <a
                  href={`${REPO}#usage`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-400 transition hover:text-cyan-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  CLI usage
                </a>
              </li>
              <li>
                <a
                  href={`${REPO}#requirements`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-400 transition hover:text-cyan-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  Requirements
                </a>
              </li>
              <li>
                <a
                  href="#docs"
                  className="text-zinc-400 transition hover:text-cyan-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  Docs &amp; FAQ
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-zinc-800/80">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs leading-5 text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              © {new Date().getFullYear()} ASCII Gaze contributors. MP4 export needs WebCodecs + H.264; WebM needs
              MediaRecorder.
            </p>
            <a
              href="#top"
              className="shrink-0 text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
