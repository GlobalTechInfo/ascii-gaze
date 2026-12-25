"use client";

import type { ExportOptions } from "@/lib/pipeline";

export type Format = "gif" | "mp4" | "webm" | "png" | "sprite";

export const FORMATS: { value: Format; label: string; note: string }[] = [
  { value: "gif", label: "Animated GIF", note: "Best compatibility" },
  { value: "mp4", label: "MP4 (H.264)", note: "Small file, needs WebCodecs" },
  { value: "webm", label: "WebM (VP9)", note: "Real-time browser capture" },
  { value: "png", label: "PNG frame", note: "Current frame only" },
  { value: "sprite", label: "PNG sprite sheet", note: "All frames in one image" },
];

interface Props {
  value: ExportOptions;
  patch: (p: Partial<ExportOptions>) => void;
  format: Format;
  onFormat: (f: Format) => void;
  onExport: () => void;
  busy: boolean;
  progress: number;
  canExport: boolean;
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-sm text-zinc-300">
      {children}
    </label>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
        checked ? "border-cyan-400/60 bg-cyan-500/80" : "border-zinc-700 bg-zinc-800"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${checked ? "translate-x-6" : "translate-x-1"}`}
      />
    </button>
  );
}

const CHARSET_PRESETS: { label: string; chars: string }[] = [
  { label: "Classic", chars: " .:;i!+*oxOX#%MW@" },
  { label: "Minimal", chars: " .:-=+*#%@" },
  { label: "Detailed", chars: " .:;~=+<>^tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B$@" },
];

export function OptionsPanel({ value, patch, format, onFormat, onExport, busy, progress, canExport }: Props) {
  const selected = FORMATS.find((f) => f.value === format);

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 shadow-lg shadow-black/20 backdrop-blur transition-shadow duration-300 hover:shadow-black/30">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Settings</h2>
          <p className="mt-1 text-xs text-zinc-500">Adjust the ASCII look before exporting.</p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="cols">Columns</Label>
            <span className="w-10 text-right font-mono text-xs tabular-nums text-zinc-400">{value.width}</span>
          </div>
          <input
            id="cols"
            type="range"
            min={40}
            max={180}
            step={10}
            value={value.width}
            onChange={(e) => patch({ width: Number(e.target.value) })}
            className="h-2 w-full accent-cyan-400"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="fps">Frame rate</Label>
            <span className="w-10 text-right font-mono text-xs tabular-nums text-zinc-400">{value.fps} fps</span>
          </div>
          <input
            id="fps"
            type="range"
            min={4}
            max={30}
            step={1}
            value={value.fps}
            onChange={(e) => patch({ fps: Number(e.target.value) })}
            className="h-2 w-full accent-cyan-400"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label>Detail scale</Label>
          <div className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-1">
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => patch({ scale: s })}
                aria-pressed={value.scale === s}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                  value.scale === s ? "bg-cyan-500 text-zinc-950" : "text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="charset">Character ramp</Label>
          <input
            id="charset"
            type="text"
            value={value.chars}
            onChange={(e) => patch({ chars: e.target.value || " ." })}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-2 font-mono text-sm text-zinc-200 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-1.5 pt-1" aria-label="Character ramp presets">
            {CHARSET_PRESETS.map((preset) => {
              const active = value.chars === preset.chars;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => patch({ chars: preset.chars })}
                  aria-pressed={active}
                  aria-label={`${preset.label} ramp`}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                    active
                      ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-100"
                      : "border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/30 px-3 py-2.5">
            <Label>Color</Label>
            <Toggle checked={!value.mono} onChange={(v) => patch({ mono: !v })} label="Color" />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/30 px-3 py-2.5">
            <Label>Invert</Label>
            <Toggle checked={value.invert} onChange={(v) => patch({ invert: v })} label="Invert" />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/30 px-3 py-2.5">
            <Label>Fill</Label>
            <Toggle checked={value.fill} onChange={(v) => patch({ fill: v })} label="Fill frame" />
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-zinc-800 pt-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-zinc-100">Export</h3>
          <p className="mt-1 text-xs text-zinc-500">Choose a format, then render and download.</p>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {FORMATS.map((f) => {
            const active = format === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => onFormat(f.value)}
                aria-pressed={active}
                className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-3 text-left transition-all duration-200 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                  active
                    ? "border-cyan-500/50 bg-cyan-500/10"
                    : "border-zinc-800 bg-zinc-950/20 hover:border-zinc-700 hover:bg-zinc-900/60"
                }`}
              >
                <div>
                  <div className={`text-sm font-medium ${active ? "text-cyan-100" : "text-zinc-200"}`}>{f.label}</div>
                  <div className="mt-0.5 text-xs text-zinc-500">{f.note}</div>
                </div>
                <span
                  className={`mt-1 inline-flex h-4 w-4 shrink-0 rounded-full border ${
                    active ? "border-cyan-300 bg-cyan-400" : "border-zinc-600 bg-transparent"
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {busy && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Rendering…</span>
              <span className="font-mono tabular-nums">{Math.round(progress * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-cyan-400 transition-[width]"
                style={{ width: `${Math.max(2, progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onExport}
          disabled={busy || !canExport}
          className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:-translate-y-px hover:bg-cyan-300 hover:shadow-cyan-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {busy
            ? `Rendering ${Math.round(progress * 100)}%`
            : !canExport
              ? "Load a video to export"
              : `Export ${selected?.label ?? "output"}`}
        </button>
        {!canExport && !busy && (
          <p className="mt-2 text-center text-xs text-zinc-500">Load a video to enable export.</p>
        )}
      </div>
    </section>
  );
}
