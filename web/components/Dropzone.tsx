"use client";

import { useCallback, useRef, useState } from "react";

interface DropzoneProps {
  onFile: (file: File) => void;
  onSample: () => void;
  disabled?: boolean;
  fileName?: string | null;
  duration?: number | null;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}:${String(rem).padStart(2, "0")}` : `${rem}s`;
}

export function Dropzone({ onFile, onSample, disabled, fileName, duration }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      // Routing (video / image / text, with a friendly error otherwise) lives in Studio.
      if (file) onFile(file);
    },
    [onFile],
  );

  const hasFile = Boolean(fileName);

  return (
    <div
      onClick={(e) => {
        if (e.target instanceof HTMLElement && e.target.closest("button")) return;
        pick();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      className={`group rounded-2xl border transition-all duration-200 ${
        dragging
          ? "dropzone-dragging border-dashed border-cyan-400 bg-cyan-400/10"
          : hasFile
            ? "border-white/[0.09] bg-[#0d1016]/85 hover:border-cyan-400/35"
            : "border-dashed border-white/15 bg-white/[0.025] hover:border-cyan-400/40 hover:bg-white/[0.04]"
      } ${disabled ? "opacity-60" : "cursor-pointer"}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*,image/*,.txt,text/plain"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        disabled={disabled}
      />

      {hasFile ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300 transition group-hover:border-cyan-300/50">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                <span className="truncate">{fileName}</span>
                {duration !== null && duration !== undefined && (
                  <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
                    {formatDuration(duration)}
                  </span>
                )}
              </p>
              <p className="text-xs text-zinc-500">
                {dragging
                  ? "Drop a file to replace the current source"
                  : "Drop a video, image or .txt here anytime · 100% local"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSample();
              }}
              disabled={disabled}
              className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-60"
            >
              Use sample
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                pick();
              }}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-60"
            >
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                />
              </svg>
              Choose file
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center gap-4 px-6 py-9 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 transition duration-200 group-hover:-translate-y-0.5">
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-zinc-100 sm:text-lg">Drop a video, image or text file</p>
            <p className="text-sm text-zinc-400">
              MP4 · WebM · MOV · PNG · JPG · .txt — processed privately on your device.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                pick();
              }}
              disabled={disabled}
              className="inline-flex items-center rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-60"
            >
              Choose file
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSample();
              }}
              disabled={disabled}
              className="inline-flex items-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-60"
            >
              Use sample
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
