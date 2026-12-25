// Port of the render core from the CLI's export.py: luminance, rolling
// black/white points, gamma tone curve and a dark-to-bright glyph ramp.
export const DEFAULT_CHARS = " .:;i!+*oxOX#%MW@";

export interface AsciiOptions {
  chars?: string;
  invert?: boolean;
}

export interface RenderedFrame {
  cols: number;
  rows: number;
  /** One glyph string per row. */
  text: string[];
  /** Per-cell 24-bit RGB (cols*rows*3) in color mode, else null. */
  colors: Uint8ClampedArray | null;
}

// 0.7 gamma LUT for the 24-bit color path (matches export.py's LUT).
const GAMMA: Uint8Array = (() => {
  const lut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) lut[i] = Math.round(255 * (i / 255) ** 0.7);
  return lut;
})();

function luma(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function percentile(hist: Int32Array, total: number, p: number): number {
  const target = total * p;
  let acc = 0;
  for (let bin = 0; bin < 256; bin++) {
    acc += hist[bin];
    if (acc >= target) return bin;
  }
  return 255;
}

export class AsciiRenderer {
  private low = 0;
  private high = 255;
  private primed = false;
  private hist = new Int32Array(256);

  constructor(private opts: AsciiOptions = {}) {}

  private get palette(): string {
    const base = this.opts.chars ?? DEFAULT_CHARS;
    return this.opts.invert ? [...base].reverse().join("") : base;
  }

  /** Drop learned black/white points so a new video starts fresh. */
  reset(): void {
    this.primed = false;
    this.low = 0;
    this.high = 255;
  }

  /**
   * Render a downsampled RGBA frame. `pixels` is RGBA (cols*rows*4), the kind
   * you get from `getImageData` on a canvas already sized cols x rows.
   */
  render(pixels: Uint8ClampedArray, cols: number, rows: number, color: boolean): RenderedFrame {
    const palette = this.palette;
    const n = palette.length;
    const cells = cols * rows;
    this.hist.fill(0);
    for (let i = 0; i < cells; i++) {
      const j = i * 4;
      const bin = Math.round(luma(pixels[j], pixels[j + 1], pixels[j + 2]));
      this.hist[bin < 0 ? 0 : bin > 255 ? 255 : bin]++;
    }
    // Enforce a minimum dynamic range, then smooth across frames.
    const targetLow = Math.min(percentile(this.hist, cells, 0.01), 65);
    const targetHigh = Math.max(percentile(this.hist, cells, 0.99), 190);
    if (!this.primed) {
      this.low = targetLow;
      this.high = targetHigh;
      this.primed = true;
    } else {
      this.low = 0.85 * this.low + 0.15 * targetLow;
      this.high = 0.85 * this.high + 0.15 * targetHigh;
    }
    const range = Math.max(1, this.high - this.low);
    const colors = color ? new Uint8ClampedArray(cells * 3) : null;
    const text = new Array<string>(rows);
    for (let y = 0; y < rows; y++) {
      let line = "";
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        let t = (luma(r, g, b) - this.low) / range;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ch = palette[Math.round(t ** 0.85 * (n - 1))];
        line += ch;
        if (colors) {
          const k = (y * cols + x) * 3;
          colors[k] = GAMMA[r];
          colors[k + 1] = GAMMA[g];
          colors[k + 2] = GAMMA[b];
        }
      }
      text[y] = line;
    }
    return { cols, rows, text, colors };
  }
}
