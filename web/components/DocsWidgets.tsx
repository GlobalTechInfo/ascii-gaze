"use client";

/** Interactive islands for Docs (semantic FAQ accordion + expand/collapse all + copy button). */
import { useState } from "react";

interface FaqItem {
  readonly q: string;
  readonly a: string;
}

export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const allOpen = items.length > 0 && items.every((item) => Boolean(openMap[item.q]));

  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    for (const item of items) next[item.q] = !allOpen;
    setOpenMap(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">Frequently asked questions</h3>
        <button
          type="button"
          aria-expanded={allOpen}
          onClick={toggleAll}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:border-cyan-400/35 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((f) => (
          <details
            key={f.q}
            open={Boolean(openMap[f.q])}
            onToggle={(e) => {
              const isOpen = e.currentTarget.open;
              setOpenMap((prev) => (prev[f.q] === isOpen ? prev : { ...prev, [f.q]: isOpen }));
            }}
            className="faq-item rounded-2xl border border-white/[0.08] bg-white/[0.025] transition-colors hover:border-white/[0.15]"
          >
            <summary className="px-4 py-3.5 text-sm font-medium text-zinc-100 focus-visible:rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70">
              <span>{f.q}</span>
            </summary>
            <p className="border-t border-white/[0.07] px-4 py-3.5 pl-11 text-sm leading-6 text-zinc-400">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
        copied
          ? "border-emerald-400/40 bg-emerald-400/12 text-emerald-200"
          : "border-white/10 bg-white/[0.04] text-zinc-200 hover:border-cyan-400/40 hover:text-cyan-200"
      }`}
    >
      {copied ? (
        <>
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <path d="m5 13 4 4L19 7" />
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
}
