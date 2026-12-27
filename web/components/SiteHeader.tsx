"use client";

import { useEffect, useRef, useState } from "react";

export interface NavItem {
  label: string;
  href: string;
}

interface SiteHeaderProps {
  nav: readonly NavItem[];
  repoUrl: string;
}

function GithubMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.67.41.36.77 1.09.77 2.2v3.27c0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function SiteHeader({ nav, repoUrl }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#studio");
  const progressRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const supportsScrollTimeline = typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");

    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (!supportsScrollTimeline && progressRef.current) {
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
        progressRef.current.style.transform = `scaleX(${pct})`;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = nav.map((n) => n.href.replace(/^#/, "")).filter(Boolean);
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (!sections.length || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [nav]);

  const closeMenu = () => {
    const el = menuRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null;
    try {
      el?.hidePopover?.();
    } catch {
      // Ignore if popover API isn't active or already closed
    }
  };

  return (
    <>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <header
        data-site-header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? "border-white/10 bg-[#07080a]/90 shadow-lg shadow-black/35 backdrop-blur-xl"
            : "border-white/[0.06] bg-[#07080a]/72 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            aria-label="ASCII Gaze — home"
          >
            <span
              aria-hidden="true"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-400/20 to-sky-500/5 font-mono text-lg font-bold text-cyan-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition group-hover:border-cyan-300/60 group-hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)]"
            >
              @
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-tight text-zinc-50">
                ASCII<span className="text-cyan-300">&nbsp;Gaze</span>
              </span>
              <span className="mt-0.5 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 sm:block">
                Local Studio
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="flex items-center">
            <ul className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 md:flex">
              {nav.map((item) => {
                const active = activeHref === item.href;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={active ? "location" : undefined}
                      className={`inline-flex rounded-full px-3.5 py-1.5 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                        active
                          ? "bg-white/10 text-zinc-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                          : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              aria-controls="mobile-site-menu"
              aria-label="Open navigation menu"
              popoverTarget="mobile-site-menu"
              popoverTargetAction="toggle"
              className="mobile-nav-trigger inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 md:hidden"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                viewBox="0 0 24 24"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <ul ref={menuRef} id="mobile-site-menu" popover="auto" className="mobile-nav-popover space-y-1 md:hidden">
              {nav.map((item) => {
                const active = activeHref === item.href;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "location" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                        active ? "bg-cyan-400/12 text-cyan-200" : "text-zinc-200 hover:bg-white/[0.06]"
                      }`}
                    >
                      {item.label}
                      <span aria-hidden="true" className="text-xs text-zinc-500">
                        ↗
                      </span>
                    </a>
                  </li>
                );
              })}
              <li className="border-t border-white/10 pt-2">
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={closeMenu}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  <GithubMark className="h-4 w-4" />
                  View source on GitHub
                </a>
              </li>
            </ul>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <a
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[13px] font-medium text-zinc-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.06] hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              <GithubMark className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href="#studio"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-sky-400 px-4 py-1.5 text-[13px] font-semibold text-zinc-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)] transition hover:from-cyan-300 hover:to-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Open studio
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
