import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SCRIPT = str(Path(__file__).resolve().parents[1] / "export.py")


def write_image(path):
    gradient = np.tile(np.linspace(0, 255, 64, dtype=np.uint8)[None, :, None], (36, 1, 3))
    cv2.imwrite(str(path), gradient)


class ExportTests(unittest.TestCase):
    def export_still(self, name, *args, source="image"):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / name
            cmd = [sys.executable, SCRIPT, str(output)]
            if source == "image":
                still = Path(tmp) / "still.png"
                write_image(still)
                cmd.append(str(still))
            elif source == "textfile":
                words = Path(tmp) / "words.txt"
                words.write_text("HELLO\nASCII", encoding="utf-8")
                cmd.append(str(words))
            elif source == "text":
                cmd += ["--text", "HELLO ASCII"]
            cmd += ["--width", "20", *args]
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertGreater(output.stat().st_size, 0)
            if name.endswith(".png"):
                with Image.open(output) as image:
                    self.assertGreater(image.width, 0)
                    self.assertGreater(image.height, 0)


    def export(self, name, *args):
        with tempfile.TemporaryDirectory() as tmp:
            source = str(Path(tmp) / "clip.avi")
            writer = cv2.VideoWriter(source, cv2.VideoWriter_fourcc(*"MJPG"), 30, (64, 36))
            for value in range(0, 250, 25):
                writer.write(np.full((36, 64, 3), value, dtype=np.uint8))
            writer.release()
            output = Path(tmp) / name
            result = subprocess.run([sys.executable, SCRIPT, str(output), source, "--width", "20", *args],
                                    capture_output=True, text=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertGreater(output.stat().st_size, 0)

    def test_gif(self):
        self.export("out.gif")

    def test_gif_mono(self):
        self.export("out.gif", "--mono")

    @unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not installed")
    def test_mp4(self):
        self.export("out.mp4")

    def test_png_from_image(self):
        self.export_still("out.png")

    def test_gif_from_image(self):
        self.export_still("out.gif")

    @unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not installed")
    def test_mp4_from_image(self):
        self.export_still("out.mp4", "--duration", "1")

    def test_png_from_text_argument(self):
        self.export_still("out.png", source="text")

    def test_png_from_text_file(self):
        self.export_still("out.png", source="textfile")

    def test_gif_from_text_file(self):
        self.export_still("out.gif", source="textfile")


if __name__ == "__main__":
    unittest.main()
