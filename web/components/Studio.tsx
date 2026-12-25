"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

// Exports are in-memory blob: URLs that the next/image optimizer can't fetch.
// This loader passes the URL through untouched; `unoptimized` keeps the optimizer off.
const blobPassThroughLoader = ({ src }: { src: string; width?: number; quality?: number }) => src;

interface Result {
  url: string;
  blob: Blob;
  name: string;
  kind: "image" | "video";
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

export function Studio() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<Live | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const [videoSrc, setVideoSrc] = useState(SAMPLE);
  const [srcKey, setSrcKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [dims, setDims] = useState<GridDims | null>(null);
  const [name, setName] = useState("sample");
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [format, setFormat] = useState<Format>("gif");
  const [options, setOptions] = useState<ExportOptions>({
    width: 180,
    fps: 30,
    invert: false,
    mono: false,
    fill: false,
    chars: DEFAULT_CHARS,
    scale: 2,
  });

  const patch = useCallback((p: Partial<ExportOptions>) => setOptions((o) => ({ ...o, ...p })), []);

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
      setError(null);
      setDims(null);
      clearResult();
      setName(label);
      setDuration(null);
      setVideoSrc(url);
      // Remount the <video> on every load (even same-url, e.g. re-clicking
      // "Use sample") so loadedmetadata always fires and `ready` never sticks.
      setSrcKey((k) => k + 1);
    },
    [clearResult],
  );

  // The <video> remounts via `key={srcKey}` on each loadSrc. Metadata can
  // arrive before hydration attaches onLoadedMetadata (common in dev), so
  // also check readyState here; otherwise `ready` would stick at false and
  // the whole studio looks dead on first load.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onMeta = () => {
      setReady(true);
      if (Number.isFinite(v.duration)) setDuration(v.duration);
      void v.play().catch(() => {});
    };
    if (v.readyState >= 1) onMeta();
    v.addEventListener("loadedmetadata", onMeta);
    return () => v.removeEventListener("loadedmetadata", onMeta);
  }, [srcKey]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  // Rebuild the live renderer when options or video readiness change.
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
        setError("Please choose a video file.");
        return;
      }
      loadSrc(URL.createObjectURL(file), baseName(file.name), true);
    },
    [loadSrc],
  );

  const handleSample = useCallback(() => {
    loadSrc(SAMPLE, "sample", false);
  }, [loadSrc]);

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

      switch (format) {
        case "gif":
          blob = await exportGif(video, options, setProgress);
          outName = `${name}.gif`;
          kind = "image";
          break;
        case "mp4":
          blob = await exportMp4(video, options, setProgress);
          outName = `${name}.mp4`;
          kind = "video";
          break;
        case "webm":
          blob = await exportWebm(video, options, setProgress);
          outName = `${name}.webm`;
          kind = "video";
          break;
        case "png":
          blob = await exportPng(video, options, setProgress);
          outName = `${name}.png`;
          kind = "image";
          break;
        case "sprite":
          blob = await exportSprite(video, options, setProgress);
          outName = `${name}-sheet.png`;
          kind = "image";
          break;
      }

      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ url, blob, name: outName, kind });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed in this browser.");
    } finally {
      setBusy(false);
      setProgress(0);
      void video.play().catch(() => {});
    }
  }, [format, options, name, ready, clearResult]);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.8fr)]">
      <section className="space-y-4">
        <Dropzone onFile={handleFile} onSample={handleSample} disabled={busy} fileName={name} />

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#050607] shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-100">Live preview</p>
              <p className="text-xs text-zinc-500">Rendered locally from your selected video.</p>
            </div>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] ${
                ready
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-700 bg-zinc-800/60 text-zinc-400"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${ready ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"}`} />
              {ready ? "Ready" : "Loading video"}
            </span>
          </div>

          <div className="p-3 sm:p-4">
            <div
              className={`overflow-auto rounded-xl border border-zinc-800/80 bg-black/90 p-2 transition ${ready ? "" : "shimmer"}`}
            >
              <canvas ref={canvasRef} className="mx-auto block h-auto max-w-full" />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span className="font-mono">{dims ? `${dims.cols}×${dims.rows} chars` : "—"}</span>
              <span className="font-mono">
                {dims ? `${Math.round(dims.outW)}×${Math.round(dims.outH)} px output` : "Loading…"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-zinc-100">Source video</p>
              <p className="text-xs text-zinc-500">Original input used for the ASCII preview and export.</p>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-zinc-500">
              {name}
              {duration !== null ? ` · ${duration.toFixed(1)}s` : ""}
            </span>
          </div>
          <video
            key={srcKey}
            ref={videoRef}
            src={videoSrc}
            controls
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
            className="aspect-video max-h-72 w-full rounded-xl border border-zinc-800 bg-black object-contain"
          />
        </div>
      </section>

      <div className="space-y-4 xl:sticky xl:top-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Input</p>
            <p className="mt-2 truncate text-sm font-medium text-zinc-100">{name}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Grid</p>
            <p className="mt-2 text-sm font-medium text-zinc-100">{dims ? `${dims.cols}×${dims.rows}` : "—"}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Format</p>
            <p className="mt-2 text-sm font-medium uppercase text-zinc-100">{format}</p>
          </div>
        </div>
        <OptionsPanel
          value={options}
          patch={patch}
          format={format}
          onFormat={setFormat}
          onExport={handleExport}
          busy={busy}
          progress={progress}
          canExport={ready && !busy}
        />

        {error && (
          <div
            role="alert"
            className="animate-pop rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {result && (
          <section className="animate-pop space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 shadow-lg shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-100">Export ready</p>
                <p className="mt-1 text-xs text-zinc-500">{result.name}</p>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                Done
              </span>
            </div>

            {result.kind === "image" ? (
              <div className="relative min-h-56 overflow-hidden rounded-xl border border-zinc-800 bg-black">
                <Image
                  src={result.url}
                  alt="ASCII export preview"
                  fill
                  sizes="(max-width: 1280px) 100vw, 480px"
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
                className="max-h-80 w-full rounded-xl border border-zinc-800 bg-black"
              />
            )}

            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.name)}
              className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
            >
              Download {result.name}
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
