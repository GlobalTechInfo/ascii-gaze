import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

SCRIPT = str(Path(__file__).resolve().parents[1] / "export.py")


class ExportTests(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()
