import { GIFEncoder, quantize, applyPalette } from "gifenc";

/** Incremental GIF writer: feed frames, then finish to get a Blob. */
export class GifWriter {
  private enc = GIFEncoder();

  constructor(
    private width: number,
    private height: number,
    private fps: number,
  ) {}

  addFrame(image: ImageData): void {
    const palette = quantize(image.data, 256);
    const index = applyPalette(image.data, palette);
    this.enc.writeFrame(index, this.width, this.height, {
      palette,
      delay: Math.round(1000 / this.fps),
    });
  }

  finish(): Blob {
    this.enc.finish();
    const bytes = this.enc.bytes();
    return new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
  }
}

function supportedWebmMime(): string {
  const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of types) if (MediaRecorder.isTypeSupported(t)) return t;
  return "video/webm";
}

export interface Mp4Source {
  /** Paint frame `i` into `out` and resolve. Drives the encoder, not real-time. */
  render: (i: number, out: HTMLCanvasElement) => Promise<void>;
  frameCount: number;
  width: number;
  height: number;
  fps: number;
  onProgress?: (p: number) => void;
}

export async function encodeMp4(src: Mp4Source): Promise<Blob> {
  const { width, height, fps, frameCount, render } = src;
  // Lazy-loaded so a browser without WebCodecs support cannot break page
  // hydration (and with it GIF/PNG/WebM) at import time.
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, Quality, canEncodeVideo } = await import("mediabunny");
  const ok = await canEncodeVideo("avc", { width, height, frameRate: fps });
  if (!ok) throw new Error("H.264 (MP4) encoding is not available in this browser.");
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat(), target });
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const source = new CanvasSource(out, { codec: "avc", quality: new Quality("high"), keyFrameInterval: 1 });
  output.addVideoTrack(source);
  await output.start();
  for (let i = 0; i < frameCount; i++) {
    await render(i, out);
    await source.add(i / fps, 1 / fps);
    if (i % 20 === 0) src.onProgress?.((i + 1) / frameCount);
  }
  src.onProgress?.(1);
  await output.finalize();
  const buffer = target.buffer;
  if (!buffer) throw new Error("MP4 export produced no data.");
  return new Blob([buffer], { type: "video/mp4" });
}

export interface WebmSource {
  /** Play the video and paint the live ASCII frame into `out` each rAF. */
  renderLive: (out: HTMLCanvasElement) => void;
  duration: number;
  fps: number;
  width: number;
  height: number;
}

export async function encodeWebm(src: WebmSource): Promise<Blob> {
  const { renderLive, duration, fps, width, height } = src;
  const mime = supportedWebmMime();
  if (!mime) throw new Error("MediaRecorder (WebM) is not available in this browser.");
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const stream = out.captureStream(fps);
  const rec = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 8_000_000,
  });
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<void>((resolve) => {
    rec.onstop = () => resolve();
  });
  rec.start(200);
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      if (performance.now() - start >= duration * 1000) {
        resolve();
        return;
      }
      renderLive(out);
      requestAnimationFrame(tick);
    };
    tick();
  });
  rec.stop();
  await stopped;
  return new Blob(chunks, { type: "video/webm" });
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"),
  );
}

/** Lay out a row of frame canvases into one sprite canvas. */
export function makeSprite(frames: HTMLCanvasElement[], perRow: number): HTMLCanvasElement {
  const rows = Math.ceil(frames.length / perRow);
  const sprite = document.createElement("canvas");
  sprite.width = frames[0].width * perRow;
  sprite.height = frames[0].height * rows;
  const ctx = sprite.getContext("2d")!;
  frames.forEach((f, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    ctx.drawImage(f, col * f.width, row * f.height);
  });
  return sprite;
}
