// Minimal typings for the `gifenc` browser GIF encoder (no @types package exists).
declare module "gifenc" {
  export interface QuantizeOptions {
    format?: "rgb" | "rgba";
    oneBitAlpha?: boolean;
  }

  export interface WriteFrameOptions {
    palette?: number[][];
    delay?: number;
    repeat?: number;
    transparent?: boolean;
    transparentIndex?: number;
  }

  export interface GifEncoderInstance {
    writeFrame(index: Uint8Array, width: number, height: number, options?: WriteFrameOptions): void;
    finish(): void;
    bytes(): Uint8Array;
  }

  export function GIFEncoder(): GifEncoderInstance;
  export function quantize(
    data: Uint8ClampedArray | Uint8Array,
    colorCount: number,
    options?: QuantizeOptions,
  ): number[][];
  export function applyPalette(data: Uint8ClampedArray | Uint8Array, palette: number[][]): Uint8Array;
}
