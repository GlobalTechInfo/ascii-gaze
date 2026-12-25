/** Downsamples the current (or a seeked) video frame to a cols x rows grid. */
export class FrameSampler {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(
    readonly video: HTMLVideoElement,
    cols: number,
    rows: number,
    private mode: "fit" | "fill" = "fit",
  ) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = cols;
    this.canvas.height = rows;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
  }

  /** Draw the frame currently at `video.currentTime` into the grid. */
  sampleCurrent(): ImageData {
    const vw = this.video.videoWidth;
    const vh = this.video.videoHeight;
    if (!vw || !vh) return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const scale =
      this.mode === "fit"
        ? Math.min(this.canvas.width / vw, this.canvas.height / vh)
        : Math.max(this.canvas.width / vw, this.canvas.height / vh);
    const dw = Math.max(1, Math.round(vw * scale));
    const dh = Math.max(1, Math.round(vh * scale));
    const dx = (this.canvas.width - dw) / 2;
    const dy = (this.canvas.height - dh) / 2;
    this.ctx.drawImage(this.video, dx, dy, dw, dh);
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Seek to `t` seconds, then return that frame's grid. */
  async sampleAt(t: number): Promise<ImageData> {
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        this.video.removeEventListener("seeked", onSeeked);
        resolve();
      };
      this.video.addEventListener("seeked", onSeeked, { once: true });
      this.video.currentTime = t;
    });
    return this.sampleCurrent();
  }
}
