"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Dropzone } from "./Dropzone";
import { OptionsPanel, type Format } from "./OptionsPanel";
import { AsciiRenderer, DEFAULT_CHARS } from "@/lib/ascii";
import { FrameSampler } from "@/lib/sampler";
import {
  computeGrid,
  exportGif,
  exportMp4,
  exportPng,
  exportSprite,
  exportWebm,
  type ExportOptions,
  type GridDims,
} from "@/lib/pipeline";
import { drawFrame } from "@/lib/draw";
import { downloadBlob } from "@/lib/download";

const SAMPLE = "/sample.mp4";

const DEFAULT_OPTIONS: ExportOptions = {
  width: 180,
  fps: 30,
  invert: false,
  mono: false,
  fill: false,
  chars: DEFAULT_CHARS,
  scale: 2,
};

type ViewMode = "ascii" | "split" | "source";

// Exports are in-memory blob: URLs that the next/image optimizer can't fetch.
const blobPassThroughLoader = ({ src }: { src: string; width?: number; quality?: number }) => src;

interface Result {
  url: string;
  blob: Blob;
  name: string;
  kind: "image" | "video";
  formatLabel: string;
}

interface Live {
  renderer: AsciiRenderer;
  sampler: FrameSampler;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scale: number;
  mono: boolean;
  cellW: number;
  cellH: number;
}

function baseName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "") || "ascii-gaze";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function Studio() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<Live | null>(null);
  const latestTextRef = useRef<string>("");
  const objectUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const [videoSrc, setVideoSrc] = useState(SAMPLE);
  const [srcKey, setSrcKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [dims, setDims] = useState<GridDims | null>(null);
  const [name, setName] = useState("sample");
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [format, setFormat] = useState<Format>("gif");
  const [viewMode, setViewMode] = useState<ViewMode>("ascii");
  const [copiedText, setCopiedText] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stageDrag, setStageDrag] = useState(false);
  const [options, setOptions] = useState<ExportOptions>(DEFAULT_OPTIONS);

  const patch = useCallback((p: Partial<ExportOptions>) => setOptions((o) => ({ ...o, ...p })), []);
  const handleReset = useCallback(() => setOptions(DEFAULT_OPTIONS), []);

  const clearResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResult(null);
  }, []);

  const loadSrc = useCallback(
    (url: string, label: string, revokePreviousObjectUrl: boolean) => {
      if (revokePreviousObjectUrl && objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = revokePreviousObjectUrl ? url : null;

      const video = videoRef.current;
      if (video) video.pause();

      setReady(false);
      setPlaying(false);
      setCurrentTime(0);
      setError(null);
      setDims(null);
      clearResult();
      setName(label);
      setDuration(null);
      setVideoSrc(url);
      setSrcKey((k) => k + 1);
    },
    [clearResult],
  );

  // Check readyState in case metadata arrived before hydration attached onLoadedMetadata.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onMeta = () => {
      setReady(true);
      if (Number.isFinite(v.duration)) setDuration(v.duration);
      void v.play().catch(() => {});
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setCurrentTime(v.currentTime);

    if (v.readyState >= 1) onMeta();
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("timeupdate", onTime);
    return () => {
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("timeupdate", onTime);
    };
  }, [srcKey]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  // Rebuild live renderer when options or video readiness change.
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!ready || !video || !canvas) return;

    const d = computeGrid(video.videoWidth, video.videoHeight, options);
    canvas.width = d.outW;
    canvas.height = d.outH;

    const sampler = new FrameSampler(video, d.cols, d.rows, options.fill ? "fill" : "fit");
    liveRef.current = {
      renderer: new AsciiRenderer({ chars: options.chars, invert: options.invert }),
      sampler,
      canvas,
      ctx: canvas.getContext("2d")!,
      scale: options.scale,
      mono: options.mono,
      cellW: d.cellW,
      cellH: d.cellH,
    };
    setDims(d);
  }, [ready, options]);

  // Paint the current video frame as ASCII continuously.
  useEffect(() => {
    if (!ready || busy) return;
    let raf = 0;
    let cancelled = false;

    const loop = () => {
      if (cancelled) return;
      const live = liveRef.current;
      const video = videoRef.current;
      if (live && video && video.readyState >= 2) {
        const img = live.sampler.sampleCurrent();
        const frame = live.renderer.render(img.data, live.sampler.canvas.width, live.sampler.canvas.height, !live.mono);
        latestTextRef.current = frame.text.join("\n");
        drawFrame(live.ctx, frame, live.cellW, live.cellH, live.mono, live.scale);
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [ready, busy]);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("video/")) {
        setError("Please choose a video file (MP4, WebM, MOV, etc.).");
        return;
      }
      loadSrc(URL.createObjectURL(file), baseName(file.name), true);
    },
    [loadSrc],
  );

  const handleSample = useCallback(() => {
    loadSrc(SAMPLE, "sample", false);
  }, [loadSrc]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || !ready || busy) return;
    if (v.paused) {
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [ready, busy]);

  const handleSeek = useCallback(
    (t: number) => {
      const v = videoRef.current;
      if (!v || !ready) return;
      v.currentTime = t;
      setCurrentTime(t);
    },
    [ready],
  );

  const handleCopyFrame = useCallback(async () => {
    const text = latestTextRef.current;
    if (!text) return;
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
    setCopiedText(true);
    window.setTimeout(() => setCopiedText(false), 1800);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by the browser
    }
  }, []);

  const handleExport = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !ready) {
      setError("Load a video before exporting.");
      return;
    }

    setBusy(true);
    setProgress(0);
    setError(null);
    clearResult();
    video.pause();

    try {
      let blob: Blob;
      let outName: string;
      let kind: "image" | "video";
      let formatLabel: string;

      switch (format) {
        case "gif":
          blob = await exportGif(video, options, setProgress);
          outName = `${name}.gif`;
          kind = "image";
          formatLabel = "GIF";
          break;
        case "mp4":
          blob = await exportMp4(video, options, setProgress);
          outName = `${name}.mp4`;
          kind = "video";
          formatLabel = "MP4";
          break;
        case "webm":
          blob = await exportWebm(video, options, setProgress);
          outName = `${name}.webm`;
          kind = "video";
          formatLabel = "WebM";
          break;
        case "png":
          blob = await exportPng(video, options, setProgress);
          outName = `${name}.png`;
          kind = "image";
          formatLabel = "PNG";
          break;
        case "sprite":
          blob = await exportSprite(video, options, setProgress);
          outName = `${name}-sheet.png`;
          kind = "image";
          formatLabel = "Sprite PNG";
          break;
      }

      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ url, blob, name: outName, kind, formatLabel });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed in this browser.");
    } finally {
      setBusy(false);
      setProgress(0);
      void video.play().catch(() => {});
    }
  }, [format, options, name, ready, clearResult]);

  const scrubMax = duration && duration > 0 ? duration : 1;
  const scrubStyle = {
    "--attr-min": "0",
    "--attr-max": String(scrubMax),
    "--control-value": String(Math.min(currentTime, scrubMax)),
  } as CSSProperties;

  return (
    <div
      className="relative grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.78fr)]"
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setStageDrag(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        setStageDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setStageDrag(false);
        if (!busy && e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
      }}
    >
      {/* Full-studio drop overlay */}
      {stageDrag && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-3xl border-2 border-dashed border-cyan-400 bg-cyan-950/60 backdrop-blur-sm"
        >
          <div className="rounded-2xl border border-cyan-300/40 bg-[#07080a]/90 px-6 py-4 text-center shadow-2xl">
            <p className="text-base font-semibold text-cyan-200">Drop your video to load it</p>
            <p className="mt-1 text-xs text-zinc-400">Everything stays inside this browser tab</p>
          </div>
        </div>
      )}

      {/* Left: Input bar + Preview stage + Export Result */}
      <section className="space-y-4">
        <Dropzone
          onFile={handleFile}
          onSample={handleSample}
          disabled={busy}
          fileName={ready || name ? name : null}
          duration={duration}
        />

        {/* Primary Preview Stage */}
        <div
          ref={stageRef}
          className={`studio-card overflow-hidden rounded-2xl ${
            isFullscreen ? "flex h-screen flex-col rounded-none border-0 bg-black" : ""
          }`}
        >
          {/* Studio window toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.02] px-3 py-2.5 sm:px-4">
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  busy
                    ? "border-cyan-400/35 bg-cyan-400/10 text-cyan-200"
                    : ready
                      ? playing
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : "border-amber-400/30 bg-amber-400/10 text-amber-200"
                      : "border-white/10 bg-white/[0.04] text-zinc-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    busy
                      ? "status-dot-live bg-cyan-300"
                      : ready
                        ? playing
                          ? "status-dot-live bg-emerald-400"
                          : "bg-amber-300"
                        : "bg-zinc-500"
                  }`}
                />
                {busy ? `Rendering ${Math.round(progress * 100)}%` : ready ? (playing ? "Live" : "Paused") : "Loading"}
              </span>
            </div>

            {/* View Mode segmented switcher */}
            <div
              role="group"
              aria-label="Preview mode"
              className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-black/50 p-0.5"
            >
              {(
                [
                  { id: "ascii", label: "ASCII" },
                  { id: "split", label: "Split" },
                  { id: "source", label: "Source" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={viewMode === m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                    viewMode === m.id
                      ? "bg-white/12 text-zinc-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Quick stage actions */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyFrame}
                disabled={!ready}
                aria-label={copiedText ? "ASCII frame copied" : "Copy current ASCII frame as text"}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-40 ${
                  copiedText
                    ? "border-emerald-400/40 bg-emerald-400/12 text-emerald-200"
                    : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-cyan-400/40 hover:text-cyan-200"
                }`}
              >
                {copiedText ? "Copied" : "Copy text"}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen preview" : "Enter fullscreen preview"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 transition hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                {isFullscreen ? (
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Canvas & Video viewport */}
          <div className={`bg-[#020305] p-2.5 sm:p-4 ${isFullscreen ? "flex-1 overflow-auto" : ""}`}>
            <div className={`grid gap-3 ${viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
              {/* ASCII canvas */}
              <div
                className={`relative overflow-auto rounded-xl border border-white/[0.07] bg-black p-2 transition ${
                  !ready ? "shimmer min-h-56" : ""
                } ${viewMode === "source" ? "sr-only" : ""}`}
              >
                <canvas
                  ref={canvasRef}
                  aria-label="Live ASCII preview canvas"
                  className="mx-auto block h-auto max-w-full rounded"
                />
                {viewMode === "split" && (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200 backdrop-blur">
                    ASCII
                  </span>
                )}
              </div>

              {/* Source video (always mounted so decoding & autoplay keep running) */}
              <div
                className={`relative overflow-hidden rounded-xl border border-white/[0.07] bg-black ${
                  viewMode === "ascii" ? "sr-only" : "flex items-center justify-center p-2"
                }`}
              >
                <video
                  key={srcKey}
                  ref={videoRef}
                  src={videoSrc}
                  controls={viewMode !== "ascii"}
                  muted
                  autoPlay
                  loop
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    setReady(true);
                    if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
                    void videoRef.current?.play().catch(() => {});
                  }}
                  onError={() => {
                    setReady(false);
                    setError("Could not decode that video in this browser. Try MP4 (H.264) or WebM.");
                  }}
                  className={`block max-h-[26rem] w-full rounded object-contain ${isFullscreen ? "max-h-[75vh]" : ""}`}
                />
                {viewMode === "split" && (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-200 backdrop-blur">
                    Source
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Playback transport + scrub bar + telemetry */}
          <div className="border-t border-white/[0.07] bg-white/[0.015] px-3 py-2.5 sm:px-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!ready || busy}
                aria-label={playing ? "Pause preview playback" : "Play preview playback"}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-100 transition hover:border-cyan-400/40 hover:bg-cyan-400/12 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-40"
              >
                {playing ? (
                  <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5 translate-x-[1px]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M6 4.5v15l13-7.5-13-7.5Z" />
                  </svg>
                )}
              </button>

              <span className="w-9 shrink-0 font-mono text-[11px] tabular-nums text-zinc-400">
                {formatTime(currentTime)}
              </span>

              <input
                type="range"
                aria-label="Seek video position"
                min={0}
                max={scrubMax}
                step={0.05}
                value={Math.min(currentTime, scrubMax)}
                disabled={!ready || busy}
                style={scrubStyle}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="studio-slider flex-1"
              />

              <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums text-zinc-500">
                {duration !== null ? formatTime(duration) : "--:--"}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-2 font-mono text-[11px] text-zinc-500">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Grid:{" "}
                  <strong className="font-medium text-zinc-300">{dims ? `${dims.cols}×${dims.rows}` : "—"}</strong>
                </span>
                <span>
                  Output:{" "}
                  <strong className="font-medium text-zinc-300">
                    {dims ? `${Math.round(dims.outW)}×${Math.round(dims.outH)} px` : "—"}
                  </strong>
                </span>
                <span>
                  Rate: <strong className="font-medium text-zinc-300">{options.fps} fps</strong>
                </span>
              </div>
              <span className="text-zinc-600">
                {options.mono ? "Monochrome" : "24-bit color"} · {options.fill ? "Fill" : "Fit"}
              </span>
            </div>
          </div>
        </div>

        {/* Error alert */}
        {error && (
          <div
            role="alert"
            className="animate-pop flex items-start justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="shrink-0 rounded-lg px-2 py-0.5 text-xs text-red-200/80 transition hover:bg-red-500/20 hover:text-red-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* Export Ready Card */}
        {result && (
          <section className="animate-pop studio-card space-y-4 rounded-2xl border-emerald-400/30 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-zinc-50">Export ready</p>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-400/12 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                    {result.formatLabel}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
                    {formatBytes(result.blob.size)}
                  </span>
                </div>
                <p className="mt-1 truncate font-mono text-xs text-zinc-500">{result.name}</p>
              </div>
              <button
                type="button"
                onClick={clearResult}
                aria-label="Dismiss export preview"
                className="rounded-lg border border-white/10 px-2 py-1 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-100"
              >
                Dismiss
              </button>
            </div>

            {result.kind === "image" ? (
              <div className="relative min-h-56 overflow-hidden rounded-xl border border-white/[0.08] bg-black">
                <Image
                  src={result.url}
                  alt="ASCII export preview"
                  fill
                  sizes="(max-width: 1280px) 100vw, 720px"
                  unoptimized
                  loader={blobPassThroughLoader}
                  className="object-contain p-2"
                />
              </div>
            ) : (
              <video
                src={result.url}
                controls
                autoPlay
                loop
                muted
                playsInline
                className="max-h-96 w-full rounded-xl border border-white/[0.08] bg-black"
              />
            )}

            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.name)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-[0_12px_28px_-12px_rgba(52,211,153,0.6)] transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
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
              Download {result.name}
            </button>
          </section>
        )}
      </section>

      {/* Right: Sticky Inspector Sidebar */}
      <aside className="xl:sticky xl:top-20">
        <OptionsPanel
          value={options}
          patch={patch}
          onReset={handleReset}
          format={format}
          onFormat={setFormat}
          onExport={handleExport}
          busy={busy}
          progress={progress}
          canExport={ready && !busy}
          duration={duration}
        />
      </aside>
    </div>
  );
}
