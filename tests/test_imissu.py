import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import imissu  # noqa: E402

SCRIPT = str(ROOT / "imissu.py")
PALETTE = np.frombuffer(b" .:#@", dtype=np.uint8)[np.linspace(0, 4, 256).round().astype(int)]


def run_cli(*args):
    return subprocess.run([sys.executable, SCRIPT, *args], capture_output=True, text=True, timeout=60)


class RenderTests(unittest.TestCase):
    def render(self, **kwargs):
        frame = np.tile(np.linspace(0, 255, 160, dtype=np.uint8)[None, :, None], (90, 1, 3))
        options = {"width": None, "aspect": 2, "levels": [], **kwargs}
        with mock.patch("shutil.get_terminal_size", return_value=os.terminal_size((80, 24))):
            return imissu.render(frame, PALETTE, **options)

    def test_fits_inside_terminal(self):
        _, (cols, rows, size) = self.render()
        self.assertEqual((cols, rows), (80, 24))
        self.assertLessEqual(size[0], 80)
        self.assertLessEqual(size[1], 24)

    def test_width_limits_columns(self):
        _, (_, _, size) = self.render(width=20)
        self.assertLessEqual(size[0], 20)

    def test_fill_uses_whole_terminal(self):
        _, (_, _, size) = self.render(fill=True)
        self.assertEqual(size, (80, 24))

    def test_color_toggle(self):
        self.assertIn("\033[38;2;", self.render()[0])
        self.assertNotIn("\033[38;2;", self.render(color=False)[0])

    def test_levels_are_remembered(self):
        levels = []
        self.render(levels=levels)
        self.assertEqual(len(levels), 1)

    def test_text_frame_has_block_letters(self):
        frame = imissu.text_frame("HELLO", font_size=48)
        self.assertEqual(frame.ndim, 3)
        self.assertGreater(frame.shape[1], frame.shape[0])  # wider than tall
        self.assertGreater(int((frame > 128).sum()), 1000)  # white letter pixels exist
        self.assertEqual(int(frame[0, 0].sum()), 0)  # black padding corner


class CliTests(unittest.TestCase):
    def test_help(self):
        result = run_cli("--help")
        self.assertEqual(result.returncode, 0)
        self.assertIn("--fill", result.stdout)

    def test_rejects_bad_arguments(self):
        for args in (["--speed", "0"], ["--aspect", "nan"], ["--width", "0"], ["--chars", "x"]):
            with self.subTest(args=args):
                self.assertEqual(run_cli(*args).returncode, 2)

    def test_missing_video(self):
        result = run_cli("does-not-exist.mp4")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Cannot read video", result.stderr)

    def test_text_argument_errors(self):
        for args in (["--text", "  "], ["--text", "hi", "extra.mp4"], ["--font-size", "4", "--text", "hi"]):
            with self.subTest(args=args):
                self.assertEqual(run_cli(*args).returncode, 2)

    def test_renders_text_still_when_piped(self):
        result = run_cli("--text", "HELLO", "--mono", "--width", "40")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(any(ch not in " \x1b[0123456789;Hm" for ch in result.stdout))

    def test_renders_image_still_when_piped(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "still.png")
            gradient = np.tile(np.linspace(0, 255, 64, dtype=np.uint8)[None, :, None], (36, 1, 3))
            self.assertTrue(cv2.imwrite(path, gradient))
            result = run_cli(path, "--mono", "--width", "40")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(any(ch not in " \x1b[0123456789;Hm" for ch in result.stdout))

    def test_plays_short_video(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "clip.avi")
            writer = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*"MJPG"), 30, (64, 36))
            for value in (0, 128, 255):
                writer.write(np.full((36, 64, 3), value, dtype=np.uint8))
            writer.release()
            result = run_cli(path, "--mono", "--speed", "10")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(result.stdout.endswith("\033[?1049l"))


if __name__ == "__main__":
    unittest.main()
