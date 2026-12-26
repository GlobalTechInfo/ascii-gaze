"use client";

/** Interactive bits of the docs (FAQ accordion, copy buttons).
 *  Split out so the rest of Docs.tsx can stay a Server Component:
 *  only this small island ships JS, the guide text renders to static HTML. */
import { useState } from "react";

export function Faq({ q, a }: { q: string; a: string }) {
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
      className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-cyan-500/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}
