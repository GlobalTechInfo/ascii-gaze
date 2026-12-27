/**
 * A renderable source: a video, a still image, or a canvas of rendered text.
 * The pipeline only needs dimensions, a drawable, and (for video) the element
 * itself for live WebM capture. Stills report `STILL_DURATION_SECONDS` so
 * MP4/WebM exports can repeat the frame into a short clip.
 */
export type SourceKind = "video" | "image" | "text";

export const STILL_DURATION_SECONDS = 2;

export interface AsciiSource {
  kind: SourceKind;
  width: number;
  height: number;
  /** Seconds of timeline: the real duration for video, STILL_DURATION_SECONDS for stills. */
  duration: number;
  drawable: CanvasImageSource;
  /** Present only for video sources (live WebM capture + pause handling). */
  video?: HTMLVideoElement;
}

export function videoSource(video: HTMLVideoElement): AsciiSource {
  return {
    kind: "video",
    width: video.videoWidth,
    height: video.videoHeight,
    duration: Number.isFinite(video.duration) ? video.duration : 0,
    drawable: video,
    video,
  };
}

export function imageSource(image: HTMLImageElement): AsciiSource {
  return {
    kind: "image",
    width: image.naturalWidth,
    height: image.naturalHeight,
    duration: STILL_DURATION_SECONDS,
    drawable: image,
  };
}

export function textSource(canvas: HTMLCanvasElement): AsciiSource {
  return {
    kind: "text",
    width: canvas.width,
    height: canvas.height,
    duration: STILL_DURATION_SECONDS,
    drawable: canvas,
  };
}
