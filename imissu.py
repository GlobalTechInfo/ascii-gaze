"""Play a local video, image or text as ASCII art in Windows CMD. Requires opencv-python.

Video loops as before. An image file is shown once; `--text` (or a .txt file)
is rendered as block letters and shown the same way. Ctrl+C exits a still.
"""
import argparse
import math
import os
import shutil
import sys
import time
from contextlib import contextmanager

import cv2
import numpy as np

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".webp", ".gif", ".tiff", ".tif"}


@contextmanager
def screen():
    restore = None
    if os.name == "nt" and sys.stdout.isatty():
        import ctypes
        from ctypes import wintypes
        import msvcrt

        kernel = ctypes.WinDLL("kernel32")
        handle = wintypes.HANDLE(msvcrt.get_osfhandle(sys.stdout.fileno()))
        mode = wintypes.DWORD()
        if not kernel.GetConsoleMode(handle, ctypes.byref(mode)) or not kernel.SetConsoleMode(handle, mode.value | 4):
            raise SystemExit("Please run this in Windows Terminal or modern Windows CMD.")
        restore = mode.value
    try:
        sys.stdout.write("\033[?1049h\033[?25l\033[2J")
        yield
    finally:
        sys.stdout.write("\033[0m\033[?25h\033[?1049l")
        sys.stdout.flush()
        if restore is not None:
            kernel.SetConsoleMode(handle, restore)


def render(frame, palette, width, aspect, levels, fill=False, color=True):
    cols, rows = shutil.get_terminal_size()
    cols, rows = max(1, cols), max(1, rows)
    limit = min(width or cols, cols)
    h, w = frame.shape[:2]
    if fill:
        # Center crop before resizing to preserve proportions.
        ratio = limit / (rows * aspect)
        cw = min(w, max(1, round(h * ratio)))
        ch = min(h, max(1, round(w / ratio)))
        x, y = (w - cw) // 2, (h - ch) // 2
        frame = frame[y:y+ch, x:x+cw]
        size = limit, rows
    else:
        scale = min(limit / w, aspect * rows / h)
        size = max(1, round(w * scale)), max(1, round(h * scale / aspect))
    left, top = (cols - size[0]) // 2, (rows - size[1]) // 2
    small = cv2.resize(frame, size, interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    # Smooth the black and white points to avoid flickering between frames.
    low, high = np.percentile(gray, [1, 99])
    target = np.array([min(low, 65), max(high, 190)])
    if levels:
        target = 0.85 * levels[0] + 0.15 * target
    levels[:] = [target]
    low, high = target
    blur = cv2.GaussianBlur(gray, (5, 5), 1.0)
    sharp = cv2.addWeighted(gray, 1.75, blur, -0.75, 0)
    tone = np.clip((np.arange(256) - low) / (high - low), 0, 1)
    gray = np.rint(255 * tone ** 0.85).astype(np.uint8)[sharp]
    glyphs = palette[gray]
    lines = []
    if color:
        rgb = cv2.LUT(small, np.rint(255 * (np.arange(256)/255)**0.7).astype(np.uint8))
    for i, row in enumerate(glyphs):
        if color:
            line = "".join(f"\033[38;2;{r};{g};{b}m{chr(c)}" if c != 32 else " "
                           for c, (b, g, r) in zip(row.tolist(), rgb[i].tolist()))
        else:
            line = row.tobytes().decode("ascii")
        lines.append(f"\033[{top+i+1};{left+1}H" + line)
    return "".join(lines) + "\033[0m", (cols, rows, size)


def palette_for(chars, invert):
    chars = chars[::-1] if invert else chars
    return np.frombuffer(chars.encode("ascii"), dtype=np.uint8)[
        np.linspace(0, len(chars) - 1, 256).round().astype(int)
    ]


def text_frame(text, font_size=96):
    """Render text as white block letters on black; return a BGR frame like cv2's."""
    from PIL import Image, ImageDraw, ImageFont

    lines = text.splitlines() or [""]
    try:
        font = ImageFont.load_default(size=font_size)
    except TypeError:  # older Pillow without sized default fonts
        font = ImageFont.load_default()
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    try:
        ascent, descent = font.getmetrics()
        line_height = max(1, ascent + descent)
    except (AttributeError, TypeError):
        boxes = [probe.textbbox((0, 0), line, font=font) for line in lines]
        line_height = max(1, max(b[3] - b[1] for b in boxes))
    width = max(int(probe.textlength(line, font=font)) for line in lines)
    padding = max(8, font_size // 2)
    image = Image.new("RGB", (max(1, width + 2 * padding), max(1, line_height * len(lines) + 2 * padding)))
    pen = ImageDraw.Draw(image)
    for i, line in enumerate(lines):
        pen.text((padding, padding + i * line_height), line, font=font, fill="white", anchor="lt")
    return cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)


def load_image_frame(path):
    frame = cv2.imread(str(path))
    if frame is None:
        raise SystemExit(f"Cannot read image {path}. Check the file path and format.")
    return frame


def still_frame_for(args):
    """Return a single BGR frame for --text / .txt / image inputs, else None (video)."""
    from pathlib import Path

    if getattr(args, "text", None) is not None:
        return text_frame(args.text, args.font_size)
    path = Path(args.input)
    if path.suffix.lower() == ".txt":
        return text_frame(path.read_text(encoding="utf-8", errors="replace"), args.font_size)
    if path.suffix.lower() in IMAGE_EXTENSIONS:
        return load_image_frame(path)
    return None


def show_still(frame, palette, args):
    """Display one still frame. Piped output gets the raw art and exits;
    an interactive terminal stays on the frame until Ctrl+C."""
    art, _ = render(frame, palette, args.width, args.aspect, [], args.fill, not args.mono)
    if not sys.stdout.isatty():
        sys.stdout.write(art + "\n")
        return
    with screen():
        sys.stdout.write(art)
        sys.stdout.flush()
        while True:
            time.sleep(3600)


def play(args):
    palette = palette_for(args.chars, args.invert)
    still = still_frame_for(args)
    if still is not None:
        show_still(still, palette, args)
        return
    video = cv2.VideoCapture(args.input)
    try:
        ok, frame = video.read()
        if not ok:
            raise SystemExit("Cannot read video. Check the file path and video format.")
        fps = video.get(cv2.CAP_PROP_FPS)
        if not math.isfinite(fps) or fps <= 0:
            fps = 30
        with screen():
            interval = 1 / (fps * args.speed)
            deadline = time.perf_counter()
            levels = []
            previous = None
            while ok:
                art, layout = render(frame, palette, args.width, args.aspect, levels, args.fill, not args.mono)
                time.sleep(max(0, deadline - time.perf_counter()))
                deadline = max(deadline + interval, time.perf_counter() + interval * 0.9)
                sys.stdout.write(("\033[2J" if previous != layout else "") + art)
                previous = layout
                sys.stdout.flush()
                ok, frame = video.read()
            time.sleep(max(0, deadline - time.perf_counter()))
    finally:
        video.release()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", nargs="?", help="Video or image file, or a .txt file (default: bundled video.mp4)")
    parser.add_argument("--text", help="Render this text as ASCII art instead of a file")
    parser.add_argument("--font-size", type=int, default=96, help="Block-letter size for --text / .txt (default 96)")
    parser.add_argument("--width", type=int, help="Maximum columns (default fits terminal)")
    parser.add_argument("--speed", type=float, default=0.5, help="Playback multiplier, video only (default 0.5)")
    parser.add_argument("--aspect", type=float, default=2, help="Font cell height divided by width")
    parser.add_argument("--chars", default=" .:;i!+*oxOX#%MW@", help="ASCII characters from dark to bright")
    parser.add_argument("--invert", action="store_true", help="Reverse brightness for light backgrounds")
    parser.add_argument("--fill", action="store_true", help="Crop the center to fill the terminal")
    parser.add_argument("--mono", action="store_true", help="Disable RGB colors")
    args = parser.parse_args()
    if not all(math.isfinite(x) and x > 0 for x in (args.speed, args.aspect)):
        parser.error("Speed and aspect must be positive finite numbers.")
    if (args.width is not None and args.width < 1) or len(args.chars) < 2 or not args.chars.isascii() or not args.chars.isprintable():
        parser.error("Use a positive width and at least two printable ASCII characters.")
    if args.font_size < 8:
        parser.error("--font-size must be at least 8.")
    if args.text is not None and args.input:
        parser.error("Give either an input file or --text, not both.")
    if args.text is not None and not args.text.strip():
        parser.error("--text needs some text.")
    try:
        from pathlib import Path
        if args.text is None and not args.input:
            args.input = str(Path(__file__).resolve().with_name("video.mp4"))
        play(args)
    except KeyboardInterrupt:
        pass
