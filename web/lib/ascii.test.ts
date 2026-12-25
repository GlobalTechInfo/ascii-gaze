import { describe, expect, it } from "vitest";
import { AsciiRenderer, DEFAULT_CHARS } from "./ascii";

function rgba(cols: number, rows: number, [r, g, b]: [number, number, number]): Uint8ClampedArray {
  const d = new Uint8ClampedArray(cols * rows * 4);
  for (let i = 0; i < cols * rows; i++) {
    d[i * 4] = r;
    d[i * 4 + 1] = g;
    d[i * 4 + 2] = b;
    d[i * 4 + 3] = 255;
  }
  return d;
}

describe("AsciiRenderer", () => {
  it("maps a solid mid-gray frame to a middle glyph", () => {
    const r = new AsciiRenderer();
    const frame = r.render(rgba(4, 4, [128, 128, 128]), 4, 4, false);
    const middle = DEFAULT_CHARS[Math.round(0.559 * (DEFAULT_CHARS.length - 1))];
    expect(frame.text[0]).toBe(middle.repeat(4));
    expect(frame.cols).toBe(4);
    expect(frame.rows).toBe(4);
  });

  it("maps dark frames to the darkest glyph and bright to the brightest", () => {
    const dark = new AsciiRenderer().render(rgba(4, 4, [0, 0, 0]), 4, 4, false);
    const bright = new AsciiRenderer().render(rgba(4, 4, [255, 255, 255]), 4, 4, false);
    expect(dark.text[0]).toBe(DEFAULT_CHARS[0].repeat(4));
    expect(bright.text[0]).toBe(DEFAULT_CHARS[DEFAULT_CHARS.length - 1].repeat(4));
  });

  it("invert mirrors the glyph choice", () => {
    const normal = new AsciiRenderer().render(rgba(4, 4, [128, 128, 128]), 4, 4, false);
    const inverted = new AsciiRenderer({ invert: true }).render(rgba(4, 4, [128, 128, 128]), 4, 4, false);
    const n = DEFAULT_CHARS.length;
    expect(inverted.text[0]).toBe(
      [...normal.text[0]].map((c) => DEFAULT_CHARS[n - 1 - DEFAULT_CHARS.indexOf(c)]).join(""),
    );
  });

  it("respects a custom charset", () => {
    const frame = new AsciiRenderer({ chars: "X" }).render(rgba(4, 4, [128, 128, 128]), 4, 4, false);
    expect(frame.text[0]).toBe("XXXX");
  });

  it("returns per-cell colors only in color mode", () => {
    const mono = new AsciiRenderer().render(rgba(2, 2, [200, 10, 30]), 2, 2, false);
    const color = new AsciiRenderer().render(rgba(2, 2, [200, 10, 30]), 2, 2, true);
    expect(mono.colors).toBeNull();
    expect(color.colors).toHaveLength(2 * 2 * 3);
  });

  it("resets learned black/white points", () => {
    const r = new AsciiRenderer();
    r.render(rgba(4, 4, [10, 10, 10]), 4, 4, false);
    r.reset();
    const after = r.render(rgba(4, 4, [240, 240, 240]), 4, 4, false);
    expect(after.text[0]).toBe(DEFAULT_CHARS[DEFAULT_CHARS.length - 1].repeat(4));
  });
});
