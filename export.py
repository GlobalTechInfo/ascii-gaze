"""Save the ASCII rendering of a video to a .gif or .mp4 file."""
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


def frames(video, fps, speed, width, mono, invert):
    chars = CHARS[::-1] if invert else CHARS
    palette = np.frombuffer(chars.encode("ascii"), dtype=np.uint8)[
        np.linspace(0, len(chars) - 1, 256).round().astype(int)
    ]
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
        h, w = frame.shape[:2]
        rows = max(1, round(h * width / w / 2))
        os.environ["LINES"] = str(rows)
        art, (_, _, size) = imissu.render(frame, palette, width, 2, levels, color=not mono)
        yield draw(art, size, font, mono)
        written += 1


def save_gif(images, path, fps):
    first, *rest = (image.quantize(64) for image in images)
    first.save(path, save_all=True, append_images=rest, duration=round(1000 / fps), loop=0, optimize=True)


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
    parser.add_argument("output", help="Output file ending in .gif or .mp4")
    parser.add_argument("video", nargs="?", default=str(Path(__file__).with_name("video.mp4")))
    parser.add_argument("--width", type=int, default=100, help="Columns (default 100)")
    parser.add_argument("--fps", type=int, default=10, help="Output frame rate (default 10)")
    parser.add_argument("--speed", type=float, default=1, help="Playback multiplier (default 1)")
    parser.add_argument("--mono", action="store_true", help="Disable colors")
    parser.add_argument("--invert", action="store_true", help="Reverse brightness")
    args = parser.parse_args()
    kind = Path(args.output).suffix.lower()
    if kind not in (".gif", ".mp4"):
        parser.error("Output must end in .gif or .mp4.")
    if args.width < 1 or args.fps < 1 or not (math.isfinite(args.speed) and args.speed > 0):
        parser.error("Width, fps and speed must be positive.")
    if Path(args.output).resolve() == Path(args.video).resolve():
        parser.error("Output must differ from the input video.")
    video = cv2.VideoCapture(args.video)
    try:
        if not video.isOpened():
            raise SystemExit("Cannot read video. Check the file path and video format.")
        images = frames(video, args.fps, args.speed, args.width, args.mono, args.invert)
        if kind == ".gif":
            save_gif(images, args.output, args.fps)
        else:
            save_mp4(images, args.output, args.fps, args.video, args.speed == 1)
    finally:
        video.release()
    print(f"Saved {args.output}")


if __name__ == "__main__":
    main()
