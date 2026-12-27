"""Save the ASCII rendering of a video, image or text to a .gif, .mp4 or .png file."""
import argparse
import math
import os
import re
import shutil
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import imissu

CHARS = " .:;i!+*oxOX#%MW@"
CELL_W, CELL_H = 6, 12
CURSOR = re.compile(r"\033\[\d+;\d+H")
COLORED = re.compile(r"\033\[38;2;(\d+);(\d+);(\d+)m(.)|( )")


def draw(art, size, font, mono):
    image = Image.new("RGB", (size[0] * CELL_W, size[1] * CELL_H))
    pen = ImageDraw.Draw(image)
    for y, row in enumerate(CURSOR.split(art.removesuffix("\033[0m"))[1:]):
        if mono:
            cells = [(c, (220, 220, 220)) for c in row]
        else:
            cells = [(c or " ", (int(r or 0), int(g or 0), int(b or 0)))
                     for r, g, b, c, _ in COLORED.findall(row)]
        for x, (char, fill) in enumerate(cells):
            if char != " ":
                pen.text((x * CELL_W, y * CELL_H), char, font=font, fill=fill)
    return image


def render_frame(frame, palette, width, mono, font, levels):
    h, w = frame.shape[:2]
    rows = max(1, round(h * width / w / 2))
    os.environ["LINES"] = str(rows)
    art, (_, _, size) = imissu.render(frame, palette, width, 2, levels, color=not mono)
    return draw(art, size, font, mono)


def _palette(invert):
    chars = CHARS[::-1] if invert else CHARS
    return np.frombuffer(chars.encode("ascii"), dtype=np.uint8)[
        np.linspace(0, len(chars) - 1, 256).round().astype(int)
    ]


def still_frames(frame, width, mono, invert, repeats=1):
    """Yield the same still frame `repeats` times (image/text -> gif/mp4/png)."""
    palette = _palette(invert)
    font = ImageFont.load_default(size=10)
    os.environ["COLUMNS"], os.environ["LINES"] = str(width), "1000"
    levels = []
    for _ in range(max(1, repeats)):
        yield render_frame(frame, palette, width, mono, font, levels)


def frames(video, fps, speed, width, mono, invert):
    palette = _palette(invert)
    source_fps = video.get(cv2.CAP_PROP_FPS)
    if not math.isfinite(source_fps) or source_fps <= 0:
        source_fps = 30
    font = ImageFont.load_default(size=10)
    # render() sizes itself from the terminal, so describe a virtual one.
    os.environ["COLUMNS"], os.environ["LINES"] = str(width), "1000"
    levels = []
    ok, frame = video.read()
    read, written = 1, 0
    while ok:
        wanted = int(written * speed * source_fps / fps)
        while ok and read <= wanted:
            ok, frame = video.read()
            read += 1
        if not ok:
            break
        yield render_frame(frame, palette, width, mono, font, levels)
        written += 1


def save_gif(images, path, fps):
    first, *rest = (image.quantize(64) for image in images)
    first.save(path, save_all=True, append_images=rest, duration=round(1000 / fps), loop=0, optimize=True)


def save_png(images, path):
    first = next(images)
    first.save(path)


def save_mp4(images, path, fps, source, with_audio):
    if not shutil.which("ffmpeg"):
        raise SystemExit("MP4 export needs ffmpeg. On Debian: sudo apt install ffmpeg")
    first = next(images)
    command = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
               "-s", f"{first.width}x{first.height}", "-r", str(fps), "-i", "-"]
    if with_audio:
        command += ["-i", source, "-map", "0:v", "-map", "1:a?", "-c:a", "aac", "-shortest"]
    command += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", path]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
        process.stdin.write(first.tobytes())
        for image in images:
            process.stdin.write(image.tobytes())
    if process.returncode:
        raise SystemExit("ffmpeg failed to write the file.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", help="Output file ending in .gif, .mp4 or .png")
    parser.add_argument("input", nargs="?", help="Input video, image or .txt file (default: bundled video.mp4)")
    parser.add_argument("--text", help="Render this text as ASCII art instead of a file")
    parser.add_argument("--font-size", type=int, default=96, help="Block-letter size for --text / .txt (default 96)")
    parser.add_argument("--duration", type=float, default=2, help="Seconds of still clip for image/text MP4 (default 2)")
    parser.add_argument("--width", type=int, default=100, help="Columns (default 100)")
    parser.add_argument("--fps", type=int, default=10, help="Output frame rate (default 10)")
    parser.add_argument("--speed", type=float, default=1, help="Video playback multiplier (default 1)")
    parser.add_argument("--mono", action="store_true", help="Disable colors")
    parser.add_argument("--invert", action="store_true", help="Reverse brightness")
    args = parser.parse_args()
    kind = Path(args.output).suffix.lower()
    if kind not in (".gif", ".mp4", ".png"):
        parser.error("Output must end in .gif, .mp4 or .png.")
    if args.width < 1 or args.fps < 1 or args.font_size < 8 or not (math.isfinite(args.speed) and args.speed > 0) \
            or not (math.isfinite(args.duration) and args.duration > 0):
        parser.error("Width, fps, speed, font size and duration must be positive.")
    if args.text is not None and args.input:
        parser.error("Give either an input file or --text, not both.")
    if args.text is not None and not args.text.strip():
        parser.error("--text needs some text.")
    if args.input and Path(args.output).resolve() == Path(args.input).resolve():
        parser.error("Output must differ from the input file.")

    def still_images(frame):
        repeats = round(args.duration * args.fps) if kind == ".mp4" else 1
        return still_frames(frame, args.width, args.mono, args.invert, repeats)

    if args.text is not None:
        images = still_images(imissu.text_frame(args.text, args.font_size))
        _save(images, kind, args, source=None, with_audio=False)
    elif args.input and Path(args.input).suffix.lower() == ".txt":
        text = Path(args.input).read_text(encoding="utf-8", errors="replace")
        if not text.strip():
            raise SystemExit("That text file is empty.")
        _save(still_images(imissu.text_frame(text, args.font_size)), kind, args, source=None, with_audio=False)
    elif args.input and Path(args.input).suffix.lower() in imissu.IMAGE_EXTENSIONS:
        _save(still_images(imissu.load_image_frame(args.input)), kind, args, source=None, with_audio=False)
    else:
        source = args.input or str(Path(__file__).with_name("video.mp4"))
        video = cv2.VideoCapture(source)
        try:
            if not video.isOpened():
                raise SystemExit("Cannot read video. Check the file path and video format.")
            images = frames(video, args.fps, args.speed, args.width, args.mono, args.invert)
            _save(images, kind, args, source=source, with_audio=args.speed == 1)
        finally:
            video.release()
    print(f"Saved {args.output}")


def _save(images, kind, args, source, with_audio):
    if kind == ".png":
        save_png(images, args.output)
    elif kind == ".gif":
        save_gif(images, args.output, args.fps)
    else:
        save_mp4(images, args.output, args.fps, source, with_audio)


if __name__ == "__main__":
    main()
