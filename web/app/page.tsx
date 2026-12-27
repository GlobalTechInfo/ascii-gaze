import { SiteHeader } from "@/components/SiteHeader";
import { Studio } from "@/components/Studio";
import { Docs, FAQS, FORMAT_GUIDE } from "@/components/Docs";
import { siteConfig } from "@/lib/site";

const REPO = siteConfig.repoUrl;

const NAV = [
  { label: "Studio", href: "#studio" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Formats", href: "#formats" },
  { label: "Docs", href: "#docs" },
] as const;

const STATS = [
  { value: "5", label: "export formats" },
  { value: "0 B", label: "uploaded" },
  { value: "180", label: "max columns" },
  { value: "100%", label: "local compute" },
] as const;

const FEATURES = [
  {
    title: "Private by design",
    body: "Your video never leaves your device. Frame decoding, ASCII luminance mapping, and encoding all run locally inside the browser tab — close the tab and everything vanishes.",
    wide: true,
    icon: <path d="M12 3l7 2.5v5c0 4.6-3 7.8-7 9.5-4-1.7-7-4.9-7-9.5v-5L12 3z" strokeLinejoin="round" />,
  },
  {
    title: "Live studio preview",
    body: "Switch between ASCII, side-by-side Split, and Source views while tuning presets, ramps, and FPS in real time.",
    wide: false,
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M2.5 12S6 4.5 12 4.5 21.5 12 21.5 12 18 19.5 12 19.5 2.5 12 2.5 12z" strokeLinejoin="round" />
      </>
    ),
  },
  {
    title: "Five export formats",
    body: "Animated GIF, compact MP4 (H.264), WebM (VP9), PNG still frames, or 8×8 PNG sprite sheets for games and CSS.",
    wide: false,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4" />
      </>
    ),
  },
  {
    title: "Copy plain ASCII text",
    body: "Grab any paused frame directly to your clipboard as plain monospace text — perfect for READMEs, banners, and terminal art.",
    wide: false,
    icon: (
      <>
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    ),
  },
  {
    title: "Fine-grained controls",
    body: "One-click presets plus custom columns, frame rate, detail scale, custom character ramps, 24-bit color, invert, and crop-to-fill.",
    wide: false,
    icon: <path d="M4 8h10M18 8h2M4 16h4M12 16h8" strokeLinecap="round" />,
  },
  {
    title: "Open source & CLI parity",
    body: "Shares its gamma curve and rolling black/white-point algorithm with the companion Python terminal CLI on GitHub.",
    wide: true,
    icon: <path d="M9 8l-4 4 4 4M15 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />,
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Import a clip",
    body: "Drag and drop an MP4, WebM, or MOV anywhere on the studio, or start instantly with the bundled sample.",
  },
  {
    n: "02",
    title: "Dial in the look",
    body: "Try a quick preset or tune columns, FPS, character ramp, color, and invert with live ASCII / Split comparison.",
  },
  {
    n: "03",
    title: "Export & download",
    body: "Copy the frame as plain text or render a GIF, MP4, WebM, PNG, or sprite sheet straight to your device.",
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
      <SiteHeader nav={NAV} repoUrl={REPO} />

      <main id="top" className="relative overflow-x-clip">
        {/* Atmospheric Hero */}
        <section
          aria-labelledby="hero-heading"
          className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20"
        >
          <div
            aria-hidden="true"
            className="bg-grid-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]"
          />

          <div className="animate-rise mx-auto max-w-4xl text-center">
            <p className="inline-flex w-fit items-center gap-2.5 rounded-full border border-cyan-400/25 bg-cyan-400/[0.08] px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-cyan-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <span className="status-dot-live h-1.5 w-1.5 rounded-full bg-cyan-300" />
              100% Client-Side · Free · No Sign-up
            </p>

            <h1
              id="hero-heading"
              className="mt-6 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-zinc-50 sm:text-5xl lg:text-[3.75rem]"
            >
              Turn video, images &amp; text into{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                crisp ASCII art
              </span>
              <span className="block text-zinc-200">in seconds, privately.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              Drop a clip, an image, or some text — dial in character ramps with real-time Split comparison, copy any
              frame as text, or export GIF, MP4, WebM, PNG, and sprite sheets — zero bytes ever uploaded.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#studio"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-sky-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-[0_14px_34px_-12px_rgba(34,211,238,0.75)] transition hover:from-cyan-300 hover:to-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Launch Studio
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#formats"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.035] px-6 py-3 text-sm font-medium text-zinc-200 transition hover:border-cyan-400/40 hover:bg-white/[0.06] hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                Compare formats
              </a>
            </div>

            <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dd className="font-mono text-2xl font-bold tracking-tight tabular-nums text-zinc-50">{s.value}</dd>
                  <dt className="mt-1 text-[11px] uppercase tracking-[0.16em] text-zinc-500">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          {/* Studio (positioned prominently right below hero) */}
          <section id="studio" aria-labelledby="studio-heading" className="mt-6 scroll-mt-24 sm:mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">
                  Interactive Workspace
                </p>
                <h2 id="studio-heading" className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                  ASCII media studio
                </h2>
              </div>
              <p className="max-w-md text-xs leading-5 text-zinc-400 sm:text-right sm:text-sm">
                The sample clip loads automatically. Drop your own video anywhere in the workspace to swap it in.
              </p>
            </div>
            <div className="animate-rise">
              <Studio />
            </div>
          </section>

          {/* Bento Features */}
          <section id="features" aria-labelledby="features-heading" className="mt-24 scroll-mt-24 lg:mt-32">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">Features</p>
              <h2 id="features-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
                Built like a real creative tool
              </h2>
              <p className="text-sm leading-6 text-zinc-400 sm:text-base">
                The exact rendering algorithm from the companion terminal CLI — upgraded with live browser tooling and
                zero server dependency.
              </p>
            </div>

            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <li key={f.title} className={`feature-card rounded-2xl p-6 ${f.wide ? "md:col-span-2" : ""}`}>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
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
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-zinc-50">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{f.body}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* How it works — connected timeline */}
          <section id="how-it-works" aria-labelledby="how-heading" className="mt-24 scroll-mt-24 lg:mt-32">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">
                How it works
              </p>
              <h2 id="how-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
                Three steps, under ten seconds
              </h2>
            </div>

            <ol className="relative grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="studio-card relative rounded-2xl p-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-400/10 font-mono text-xs font-bold text-cyan-200">
                      {s.n}
                    </span>
                    <div
                      aria-hidden="true"
                      className="hidden h-px flex-1 bg-gradient-to-r from-cyan-400/30 to-transparent md:block"
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-zinc-50">
                    <span className="sr-only">Step {s.n}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Formats comparison table */}
          <section id="formats" aria-labelledby="formats-heading" className="mt-24 scroll-mt-24 lg:mt-32">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">
                Export formats
              </p>
              <h2 id="formats-heading" className="text-3xl font-bold tracking-tight text-zinc-50">
                Pick the right format for the job
              </h2>
              <p className="text-sm leading-6 text-zinc-400 sm:text-base">
                Every format renders from the exact live preview settings. Missing codecs display a clear, actionable
                message.
              </p>
            </div>

            <div className="studio-card overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[620px] text-left text-sm">
                <caption className="sr-only">
                  Comparison of ASCII Gaze export formats, best uses and requirements
                </caption>
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    <th scope="col" className="px-5 py-4 font-semibold">
                      Format
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold">
                      Strength
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold">
                      Best for
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold">
                      Good to know
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FORMAT_GUIDE.map((f) => (
                    <tr
                      key={f.name}
                      className="border-b border-white/[0.06] transition-colors last:border-0 hover:bg-white/[0.025]"
                    >
                      <th scope="row" className="whitespace-nowrap px-5 py-4 align-top font-semibold text-zinc-100">
                        {f.name}
                      </th>
                      <td className="whitespace-nowrap px-5 py-4 align-top">
                        <span className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[11px] text-cyan-200">
                          {f.badge}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top leading-6 text-zinc-300">{f.best}</td>
                      <td className="px-5 py-4 align-top leading-6 text-zinc-500">{f.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Docs & FAQ */}
          <div className="mt-24 lg:mt-32">
            <Docs />
          </div>

          {/* Final CTA */}
          <section
            aria-labelledby="cta-heading"
            className="relative mt-24 overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-cyan-500/15 via-[#0b0e14] to-emerald-500/10 p-8 text-center shadow-2xl shadow-black/40 sm:p-12 lg:mt-32"
          >
            <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative mx-auto max-w-2xl">
              <h2 id="cta-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                Ready to render your clip?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-zinc-300 sm:text-base">
                Load the sample or drop your own video. Instant preview, five export formats, zero uploads.
              </p>
              <a
                href="#studio"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-sky-400 px-7 py-3 text-sm font-semibold text-zinc-950 shadow-[0_14px_34px_-12px_rgba(34,211,238,0.7)] transition hover:from-cyan-300 hover:to-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Open the studio
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
        </div>
      </main>

      <footer data-site-footer className="border-t border-white/[0.08] bg-[#050608]/90">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
          <div className="space-y-3">
            <p className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-400/10 font-mono text-lg font-bold text-cyan-200"
              >
                @
              </span>
              <span className="font-semibold tracking-tight text-zinc-50">
                ASCII<span className="text-cyan-300">&nbsp;Gaze</span>
              </span>
            </p>
            <p className="max-w-sm text-sm leading-6 text-zinc-500">
              Free, private, open-source ASCII media studio. Decode, preview, and export locally inside your browser.
            </p>
          </div>
          <nav aria-label="Product">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="rounded text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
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
                  className="inline-flex items-center gap-2 rounded text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  <GithubMark className="h-3.5 w-3.5" /> Source code on GitHub
                </a>
              </li>
              <li>
                <a
                  href={`${REPO}#usage`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  CLI usage
                </a>
              </li>
              <li>
                <a
                  href={`${REPO}#requirements`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  Requirements
                </a>
              </li>
              <li>
                <a
                  href="#docs"
                  className="rounded text-zinc-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  Docs &amp; FAQ
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/[0.06]">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs leading-5 text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              © {new Date().getFullYear()} ASCII Gaze contributors. MP4 uses WebCodecs + H.264; WebM uses MediaRecorder.
            </p>
            <a
              href="#top"
              className="shrink-0 rounded text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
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
