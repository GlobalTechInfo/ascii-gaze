import type { RenderedFrame } from "./ascii";

export const FONT_STACK = 'ui-monospace, "Cascadia Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace';

export interface CellMetrics {
  cellW: number;
  cellH: number;
}

function fontFor(scale: number): string {
  return `${Math.round(14 * scale)}px ${FONT_STACK}`;
}

/** Measure a monospace cell at the given scale. */
export function measureCells(ctx: CanvasRenderingContext2D, scale: number): CellMetrics {
  ctx.font = fontFor(scale);
  const cellW = ctx.measureText("M").width;
  return { cellW, cellH: cellW * 2 };
}

/** Paint one rendered frame into `ctx` at the given cell size. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  frame: RenderedFrame,
  cellW: number,
  cellH: number,
  mono: boolean,
  scale = 1,
): void {
  const w = frame.cols * cellW;
  const h = frame.rows * cellH;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.font = fontFor(scale);
  ctx.textBaseline = "top";
  for (let y = 0; y < frame.rows; y++) {
    const line = frame.text[y];
    for (let x = 0; x < frame.cols; x++) {
      const ch = line[x];
      if (ch === " ") continue;
      if (mono) ctx.fillStyle = "rgb(220,220,220)";
      else if (frame.colors) {
        const k = (y * frame.cols + x) * 3;
        ctx.fillStyle = `rgb(${frame.colors[k]},${frame.colors[k + 1]},${frame.colors[k + 2]})`;
      }
      ctx.fillText(ch, x * cellW, y * cellH);
    }
  }
}
