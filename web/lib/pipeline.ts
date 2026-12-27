import { AsciiRenderer, type AsciiOptions } from "./ascii";
import { FrameSampler } from "./sampler";
import { STILL_DURATION_SECONDS, type AsciiSource } from "./source";
import { measureCells, drawFrame } from "./draw";
import { GifWriter, encodeMp4, encodeWebm, canvasToPngBlob, makeSprite } from "./encoders";

export interface ExportOptions extends AsciiOptions {
  width: number;
  fps: number;
  mono: boolean;
  invert: boolean;
  fill: boolean;
  scale: number;
}

export interface GridDims {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  outW: number;
  outH: number;
}

export const MAX_FRAMES = 1200;
const SPRITE_MAX = 64;

export function computeGrid(videoW: number, videoH: number, opts: ExportOptions): GridDims {
  const cols = opts.width;
  const aspect = 2; // font cell height / width, matches the CLI default
  const rows = Math.max(1, Math.round((cols * videoH) / videoW / aspect));
  const { cellW, cellH } = measureCells(document.createElement("canvas").getContext("2d")!, opts.scale);
  return { cols, rows, cellW, cellH, outW: Math.round(cols * cellW), outH: Math.round(rows * cellH) };
}

interface Ready {
  renderer: AsciiRenderer;
  sampler: FrameSampler;
  source: AsciiSource;
  outCanvas: HTMLCanvasElement;
  outCtx: CanvasRenderingContext2D;
  dims: GridDims;
  frameCount: number;
  opts: ExportOptions;
}

export type ExportFormat = "gif" | "mp4" | "webm" | "png" | "sprite";

/**
 * Frames to render per format. Stills (image/text) are a single frame for
 * GIF/PNG/sprite, and a short repeated clip for MP4/WebM; video is its real
 * timeline capped at MAX_FRAMES (sprite additionally capped at SPRITE_MAX).
 */
export function frameCountFor(source: AsciiSource, opts: ExportOptions, format: ExportFormat): number {
  if (format === "png") return 1;
  if (source.kind !== "video") {
    return format === "mp4" || format === "webm" ? Math.round(STILL_DURATION_SECONDS * opts.fps) : 1;
  }
  const total = Math.max(1, Math.ceil(source.duration * opts.fps));
  return format === "sprite" ? Math.min(SPRITE_MAX, total) : Math.min(MAX_FRAMES, total);
}

function setup(source: AsciiSource, opts: ExportOptions, format: ExportFormat): Ready {
  const dims = computeGrid(source.width, source.height, opts);
  const renderer = new AsciiRenderer({ chars: opts.chars, invert: opts.invert });
  const sampler = new FrameSampler(
    source.drawable,
    source.width,
    source.height,
    dims.cols,
    dims.rows,
    opts.fill ? "fill" : "fit",
  );
  const outCanvas = document.createElement("canvas");
  outCanvas.width = dims.outW;
  outCanvas.height = dims.outH;
  const outCtx = outCanvas.getContext("2d")!;
  const frameCount = frameCountFor(source, opts, format);
  return { renderer, sampler, source, outCanvas, outCtx, dims, frameCount, opts };
}

async function paintInto(r: Ready, i: number, ctx: CanvasRenderingContext2D): Promise<void> {
  const t = Math.min(Math.max(0, r.source.duration - 0.001), i / r.opts.fps);
  const img = await r.sampler.sampleAt(t);
  const frame = r.renderer.render(img.data, r.dims.cols, r.dims.rows, !r.opts.mono);
  drawFrame(ctx, frame, r.dims.cellW, r.dims.cellH, r.opts.mono, r.opts.scale);
}

type Progress = (p: number) => void;

export async function exportGif(source: AsciiSource, opts: ExportOptions, onProgress?: Progress): Promise<Blob> {
  const r = setup(source, opts, "gif");
  const gif = new GifWriter(r.dims.outW, r.dims.outH, opts.fps);
  for (let i = 0; i < r.frameCount; i++) {
    await paintInto(r, i, r.outCtx);
    gif.addFrame(r.outCtx.getImageData(0, 0, r.dims.outW, r.dims.outH));
    onProgress?.(i / r.frameCount);
  }
  return gif.finish();
}

export async function exportMp4(source: AsciiSource, opts: ExportOptions, onProgress?: Progress): Promise<Blob> {
  const r = setup(source, opts, "mp4");
  return encodeMp4({
    render: async (i, out) => {
      await paintInto(r, i, out.getContext("2d")!);
    },
    frameCount: r.frameCount,
    width: r.dims.outW,
    height: r.dims.outH,
    fps: opts.fps,
    onProgress,
  });
}

export async function exportWebm(source: AsciiSource, opts: ExportOptions, onProgress?: Progress): Promise<Blob> {
  const r = setup(source, opts, "webm");
  const video = source.video;
  const duration = Math.min(source.duration || 0, MAX_FRAMES / opts.fps);
  const totalMs = Math.max(1, duration * 1000);
  const started = performance.now();
  const timer = setInterval(() => {
    onProgress?.(Math.min(0.99, (performance.now() - started) / totalMs));
  }, 120);
  if (video) {
    video.currentTime = 0;
    await video.play();
  }
  try {
    const blob = await encodeWebm({
      renderLive: (out) => {
        const img = r.sampler.sampleCurrent();
        const frame = r.renderer.render(img.data, r.dims.cols, r.dims.rows, !opts.mono);
        drawFrame(out.getContext("2d")!, frame, r.dims.cellW, r.dims.cellH, opts.mono, opts.scale);
      },
      duration,
      fps: opts.fps,
      width: r.dims.outW,
      height: r.dims.outH,
    });
    onProgress?.(1);
    return blob;
  } finally {
    clearInterval(timer);
    video?.pause();
  }
}

export async function exportPng(source: AsciiSource, opts: ExportOptions, onProgress?: Progress): Promise<Blob> {
  const r = setup(source, opts, "png");
  const img = r.sampler.sampleCurrent();
  const frame = r.renderer.render(img.data, r.dims.cols, r.dims.rows, !opts.mono);
  drawFrame(r.outCtx, frame, r.dims.cellW, r.dims.cellH, opts.mono, opts.scale);
  onProgress?.(1);
  return canvasToPngBlob(r.outCanvas);
}

export async function exportSprite(source: AsciiSource, opts: ExportOptions, onProgress?: Progress): Promise<Blob> {
  const r = setup(source, opts, "sprite");
  const cap = r.frameCount;
  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < cap; i++) {
    const out = document.createElement("canvas");
    out.width = r.dims.outW;
    out.height = r.dims.outH;
    await paintInto(r, i, out.getContext("2d")!);
    frames.push(out);
    onProgress?.(i / cap);
  }
  onProgress?.(1);
  return canvasToPngBlob(makeSprite(frames, 8));
}
