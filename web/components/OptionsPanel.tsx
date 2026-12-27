"use client";

import type { CSSProperties } from "react";
import { DEFAULT_CHARS } from "@/lib/ascii";
import { MAX_FRAMES, type ExportOptions } from "@/lib/pipeline";

export type Format = "gif" | "mp4" | "webm" | "png" | "sprite";

export const FORMATS: { value: Format; label: string; short: string; badge: string; note: string }[] = [
  { value: "gif", label: "Animated GIF", short: "GIF", badge: "Universal", note: "Shares everywhere, no codec" },
  { value: "mp4", label: "MP4 (H.264)", short: "MP4", badge: "Compact", note: "Smallest video, needs WebCodecs" },
  { value: "webm", label: "WebM (VP9)", short: "WebM", badge: "Web-native", note: "Real-time browser capture" },
  { value: "png", label: "PNG frame", short: "PNG", badge: "Instant", note: "Current frame snapshot" },
  { value: "sprite", label: "PNG sprite sheet", short: "Sheet", badge: "64 frames", note: "8×8 grid for games & CSS" },
];

const CHARSET_PRESETS: { label: string; chars: string }[] = [
  { label: "Classic", chars: DEFAULT_CHARS },
  { label: "Minimal", chars: " .:-=+*#%@" },
  { label: "Blocks", chars: " ░▒▓█" },
  { label: "Detailed", chars: " .:;~=+<>^tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B$@" },
];

const QUICK_PRESETS: { id: string; label: string; patch: Partial<ExportOptions> }[] = [
  {
    id: "balanced",
    label: "Balanced",
    patch: { width: 120, fps: 18, scale: 2, mono: false, invert: false, fill: false, chars: DEFAULT_CHARS },
  },
  {
    id: "hd",
    label: "Ultra HD",
    patch: { width: 180, fps: 30, scale: 2, mono: false, invert: false, chars: DEFAULT_CHARS },
  },
  {
    id: "mono",
    label: "Mono",
    patch: { mono: true, invert: false, chars: " .:-=+*#%@" },
  },
  {
    id: "light-gif",
    label: "Light GIF",
    patch: { width: 80, fps: 10, scale: 1, mono: false, invert: false, chars: " .:-=+*#%@" },
  },
  {
    id: "invert",
    label: "Inverted",
    patch: { invert: true },
  },
];

interface Props {
  value: ExportOptions;
  patch: (p: Partial<ExportOptions>) => void;
  onReset: () => void;
  format: Format;
  onFormat: (f: Format) => void;
  onExport: () => void;
  busy: boolean;
  progress: number;
  canExport: boolean;
  duration: number | null;
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-medium text-zinc-200">
      {children}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
        checked
          ? "border-cyan-400/45 bg-cyan-400/10"
          : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.16] hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className={`text-xs font-semibold ${checked ? "text-cyan-100" : "text-zinc-200"}`}>{label}</span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition ${
            checked ? "border-cyan-300/60 bg-cyan-400" : "border-white/15 bg-zinc-800"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full transition ${
              checked ? "translate-x-[18px] bg-zinc-950" : "translate-x-0.5 bg-zinc-300"
            }`}
          />
        </span>
      </div>
      <span className="text-[11px] leading-tight text-zinc-500">{hint}</span>
    </button>
  );
}

function sliderVars(val: number, min: number, max: number): CSSProperties {
  return {
    "--attr-min": String(min),
    "--attr-max": String(max),
    "--control-value": String(val),
  } as CSSProperties;
}

export function OptionsPanel({
  value,
  patch,
  onReset,
  format,
  onFormat,
  onExport,
  busy,
  progress,
  canExport,
  duration,
}: Props) {
  const selected = FORMATS.find((f) => f.value === format);
  const rawFrames = duration !== null ? Math.max(1, Math.ceil(duration * value.fps)) : null;
  const estFrames =
    format === "png"
      ? 1
      : format === "sprite" && rawFrames !== null
        ? Math.min(64, Math.min(MAX_FRAMES, rawFrames))
        : rawFrames !== null
          ? Math.min(MAX_FRAMES, rawFrames)
          : null;
  const isCapped = format !== "png" && format !== "sprite" && rawFrames !== null && rawFrames > MAX_FRAMES;

  return (
    <section className="studio-card rounded-2xl p-5 backdrop-blur-xl">
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-zinc-50">Studio Inspector</h2>
          <p className="mt-0.5 text-xs text-zinc-500">Changes apply live to the preview.</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={busy}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {/* Quick Presets */}
      <div className="mb-5 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Quick presets</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={busy}
              onClick={() => patch(p.patch)}
              className="rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.08] hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-50"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {/* Columns */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="cols">Columns</Label>
            <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-xs tabular-nums text-cyan-200">
              {value.width}
            </span>
          </div>
          <input
            id="cols"
            type="range"
            min={40}
            max={180}
            step={10}
            value={value.width}
            aria-valuetext={`${value.width} columns`}
            disabled={busy}
            style={sliderVars(value.width, 40, 180)}
            onChange={(e) => patch({ width: Number(e.target.value) })}
            className="studio-slider"
          />
          <div className="flex justify-between font-mono text-[10px] text-zinc-600">
            <span>40 · fast</span>
            <span>110</span>
            <span>180 · crisp</span>
          </div>
        </div>

        {/* Frame rate */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="fps">Frame rate</Label>
            <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-xs tabular-nums text-cyan-200">
              {value.fps} fps
            </span>
          </div>
          <input
            id="fps"
            type="range"
            min={4}
            max={30}
            step={1}
            value={value.fps}
            aria-valuetext={`${value.fps} frames per second`}
            disabled={busy}
            style={sliderVars(value.fps, 4, 30)}
            onChange={(e) => patch({ fps: Number(e.target.value) })}
            className="studio-slider"
          />
          <div className="flex justify-between font-mono text-[10px] text-zinc-600">
            <span>4 fps</span>
            <span>16 fps</span>
            <span>30 fps</span>
          </div>
        </div>

        {/* Detail scale */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label>Detail scale</Label>
            <p className="text-[11px] text-zinc-500">Glyph canvas resolution</p>
          </div>
          <div className="flex gap-1 rounded-xl border border-white/[0.09] bg-black/40 p-1">
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => patch({ scale: s })}
                aria-pressed={value.scale === s}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                  value.scale === s
                    ? "bg-cyan-400 text-zinc-950 shadow-sm shadow-cyan-400/30"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Character ramp */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="charset">Character ramp</Label>
            <span className="font-mono text-[10px] text-zinc-500">
              {[...(value.chars ?? DEFAULT_CHARS)].length} glyphs
            </span>
          </div>
          <input
            id="charset"
            type="text"
            value={value.chars}
            disabled={busy}
            onChange={(e) => patch({ chars: e.target.value || " ." })}
            className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 font-mono text-xs tracking-wide text-zinc-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-50"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-1.5" aria-label="Character ramp presets">
            {CHARSET_PRESETS.map((preset) => {
              const active = value.chars === preset.chars;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={busy}
                  onClick={() => patch({ chars: preset.chars })}
                  aria-pressed={active}
                  aria-label={`${preset.label} ramp`}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                    active
                      ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-100"
                      : "border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:border-white/20 hover:text-zinc-100"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-3 gap-2">
          <Toggle checked={!value.mono} onChange={(v) => patch({ mono: !v })} label="Color" hint="24-bit RGB" />
          <Toggle checked={value.invert} onChange={(v) => patch({ invert: v })} label="Invert" hint="Flip ramp" />
          <Toggle checked={value.fill} onChange={(v) => patch({ fill: v })} label="Fill" hint="Crop to fit" />
        </div>
      </div>

      {/* Export section */}
      <div className="mt-6 border-t border-white/[0.08] pt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-zinc-50">Export</h3>
            <p className="mt-0.5 text-xs text-zinc-500">Pick a format and render locally.</p>
          </div>
          {estFrames !== null && (
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                isCapped
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-200"
                  : "border-white/10 bg-white/[0.04] text-zinc-400"
              }`}
              title={isCapped ? `Capped at ${MAX_FRAMES} frames for browser performance` : undefined}
            >
              {isCapped ? `Capped · ${estFrames}f` : `~${estFrames}f`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {FORMATS.map((f) => {
            const active = format === f.value;
            return (
              <button
                key={f.value}
                type="button"
                disabled={busy}
                onClick={() => onFormat(f.value)}
                aria-pressed={active}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-60 ${
                  active
                    ? "border-cyan-400/50 bg-cyan-400/[0.11] shadow-[inset_0_1px_0_rgba(34,211,238,0.18)]"
                    : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.16] hover:bg-white/[0.045]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[13px] font-medium ${active ? "text-cyan-100" : "text-zinc-200"}`}>
                      {f.label}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        active ? "bg-cyan-400/20 text-cyan-200" : "bg-white/[0.05] text-zinc-500"
                      }`}
                    >
                      {f.badge}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{f.note}</p>
                </div>
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                    active ? "border-cyan-300 bg-cyan-400" : "border-zinc-600 bg-transparent"
                  }`}
                  aria-hidden="true"
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" />}
                </span>
              </button>
            );
          })}
        </div>

        {busy && (
          <div className="mt-4 space-y-1.5" role="status" aria-live="polite">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Rendering {selected?.short}…</span>
              <span className="font-mono tabular-nums text-cyan-300">{Math.round(progress * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 transition-[width] duration-150"
                style={{ width: `${Math.max(3, progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onExport}
          disabled={busy || !canExport}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-[0_12px_32px_-12px_rgba(34,211,238,0.65)] transition hover:from-cyan-300 hover:to-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
        >
          {busy ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border-2 border-zinc-950/30 border-t-zinc-950 motion-safe:animate-spin"
              />
              Rendering {Math.round(progress * 100)}%
            </>
          ) : !canExport ? (
            "Load a video to export"
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                />
              </svg>
              Export {selected?.label ?? "output"}
            </>
          )}
        </button>

        {!canExport && !busy && (
          <p className="mt-2 text-center text-[11px] text-zinc-500">Drop or load a video to enable export.</p>
        )}
      </div>
    </section>
  );
}
