"use client";

import { useCallback, useRef, useState } from "react";

interface DropzoneProps {
  onFile: (file: File) => void;
  onSample: () => void;
  disabled?: boolean;
  fileName?: string | null;
}

export function Dropzone({ onFile, onSample, disabled, fileName }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file && file.type.startsWith("video/")) onFile(file);
    },
    [onFile],
  );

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
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      className={`group flex min-h-44 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-8 text-center transition-all duration-300 ${
        dragging
          ? "dropzone-dragging scale-[1.01] border-cyan-400 bg-cyan-400/10"
          : "border-zinc-700 bg-zinc-900/40 hover:border-zinc-500 hover:bg-zinc-900/70 hover:shadow-lg hover:shadow-black/20"
      } ${disabled ? "opacity-60" : "cursor-pointer"}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        disabled={disabled}
      />
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/80 text-cyan-300 transition duration-300 group-hover:-translate-y-0.5 group-hover:border-cyan-500/40">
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
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
      </div>
      <div className="rounded-full border border-zinc-700 bg-zinc-950/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
        Local video input
      </div>
      <div className="space-y-1">
        <p className="text-base font-medium text-zinc-100 sm:text-lg">Drag and drop a video</p>
        <p className="text-sm text-zinc-400">MP4, WebM, MOV. Processed locally in your browser.</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            pick();
          }}
          disabled={disabled}
          className="inline-flex items-center rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-60"
        >
          Choose video
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSample();
          }}
          disabled={disabled}
          className="inline-flex items-center rounded-xl border border-zinc-700 bg-zinc-950/50 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-60"
        >
          Use sample
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        {fileName ? (
          <>
            Selected: <span className="font-medium text-zinc-300">{fileName}</span>
          </>
        ) : (
          "No file leaves your device."
        )}
      </p>
    </div>
  );
}
