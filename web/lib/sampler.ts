/** Downsamples a drawable source (video frame, image, or text canvas) to a cols x rows grid. */
export class FrameSampler {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(
    readonly source: CanvasImageSource,
    readonly sourceWidth: number,
    readonly sourceHeight: number,
    cols: number,
    rows: number,
    private mode: "fit" | "fill" = "fit",
  ) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = cols;
    this.canvas.height = rows;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
  }

  /** Draw the source's current frame into the grid. */
  sampleCurrent(): ImageData {
    const vw = this.sourceWidth;
    const vh = this.sourceHeight;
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
    this.ctx.drawImage(this.source, dx, dy, dw, dh);
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Seek to `t` seconds (video sources only), then return that frame's grid.
   * Still sources (image/text) ignore `t` and return their single frame.
   */
  async sampleAt(t: number): Promise<ImageData> {
    const src = this.source;
    if (src instanceof HTMLVideoElement) {
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          src.removeEventListener("seeked", onSeeked);
          resolve();
        };
        src.addEventListener("seeked", onSeeked, { once: true });
        src.currentTime = t;
      });
    }
    return this.sampleCurrent();
  }
}
