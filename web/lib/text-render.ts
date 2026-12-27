/**
 * Text → drawable canvas: white bold block letters on black, sized to the text.
 * The ASCII renderer then samples this canvas like any image frame, so text
 * art reads exactly like image art (bright letters = dense glyphs).
 */

export const TEXT_FONT_STACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export function textFont(fontPx: number): string {
  return `700 ${fontPx}px ${TEXT_FONT_STACK}`;
}

/** Split into lines, normalizing CRLF and dropping trailing blank lines. */
export function splitTextLines(text: string): string[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines.length ? lines : [""];
}

export interface TextLayout {
  width: number;
  height: number;
  lineHeight: number;
  padding: number;
}

/** Pure layout math (measure is injected for testability). */
export function textLayout(lines: string[], fontPx: number, measure: (line: string) => number): TextLayout {
  const padding = Math.max(8, Math.round(fontPx * 0.5));
  const lineHeight = Math.ceil(fontPx * 1.25);
  const contentW = lines.reduce((m, l) => Math.max(m, measure(l)), 0);
  return {
    width: Math.max(1, Math.ceil(contentW) + padding * 2),
    height: Math.max(1, lineHeight * lines.length + padding * 2),
    lineHeight,
    padding,
  };
}

/** Build the text canvas, or null when the text is effectively empty. */
export function buildTextCanvas(text: string, fontPx: number): HTMLCanvasElement | null {
  const lines = splitTextLines(text);
  if (lines.every((l) => l.trim() === "")) return null;

  const probe = document.createElement("canvas");
  const pctx = probe.getContext("2d")!;
  pctx.font = textFont(fontPx);
  const layout = textLayout(lines, fontPx, (l) => pctx.measureText(l).width);

  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = textFont(fontPx);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  lines.forEach((line, i) => {
    ctx.fillText(line, layout.padding, layout.padding + i * layout.lineHeight);
  });
  return canvas;
}
