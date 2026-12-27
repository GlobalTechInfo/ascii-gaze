import { describe, expect, it } from "vitest";
import { splitTextLines, textLayout } from "./text-render";
import { frameCountFor, type ExportOptions } from "./pipeline";
import { STILL_DURATION_SECONDS, type AsciiSource } from "./source";

const baseOpts: ExportOptions = {
  width: 100,
  fps: 10,
  mono: false,
  invert: false,
  fill: false,
  scale: 2,
  chars: " .:;i!+*oxOX#%MW@",
};

const still = (kind: "image" | "text"): AsciiSource => ({
  kind,
  width: 800,
  height: 600,
  duration: STILL_DURATION_SECONDS,
  drawable: null as unknown as CanvasImageSource,
});

const video = (duration = 10): AsciiSource => ({
  kind: "video",
  width: 1280,
  height: 720,
  duration,
  drawable: null as unknown as CanvasImageSource,
});

describe("splitTextLines", () => {
  it("normalizes CRLF and drops trailing blank lines", () => {
    expect(splitTextLines("a\r\nb\r\n\r\n")).toEqual(["a", "b"]);
  });

  it("keeps interior blank lines", () => {
    expect(splitTextLines("a\n\nb")).toEqual(["a", "", "b"]);
  });

  it("falls back to a single empty line", () => {
    expect(splitTextLines("")).toEqual([""]);
  });
});

describe("textLayout", () => {
  it("sizes to the widest line plus padding", () => {
    const layout = textLayout(["hi", "hello!"], 100, (l) => l.length * 50);
    expect(layout.padding).toBe(50);
    expect(layout.lineHeight).toBe(125);
    expect(layout.width).toBe(6 * 50 + 100);
    expect(layout.height).toBe(125 * 2 + 100);
  });

  it("keeps a minimum padding for tiny fonts", () => {
    expect(textLayout(["x"], 8, () => 10).padding).toBe(8);
  });
});

describe("frameCountFor", () => {
  it("renders one frame for still GIF/PNG/sprite", () => {
    expect(frameCountFor(still("image"), baseOpts, "gif")).toBe(1);
    expect(frameCountFor(still("image"), baseOpts, "png")).toBe(1);
    expect(frameCountFor(still("text"), baseOpts, "sprite")).toBe(1);
  });

  it("repeats stills into a short clip for MP4/WebM", () => {
    expect(frameCountFor(still("image"), baseOpts, "mp4")).toBe(STILL_DURATION_SECONDS * baseOpts.fps);
    expect(frameCountFor(still("text"), baseOpts, "webm")).toBe(STILL_DURATION_SECONDS * baseOpts.fps);
  });

  it("uses the real timeline for video (with caps)", () => {
    expect(frameCountFor(video(10), baseOpts, "gif")).toBe(100);
    expect(frameCountFor(video(10), baseOpts, "sprite")).toBe(64);
    expect(frameCountFor(video(1000), baseOpts, "gif")).toBe(1200);
  });
});
