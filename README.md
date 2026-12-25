
# ascii-gaze

Play a local video as ASCII art in your terminal, in 24-bit color or monochrome.
Built for Windows Terminal and modern Windows CMD.

## Preview

<p align="center">
  <img src="docs/demo.gif" alt="ASCII playback of the bundled video">
</p>

<p align="center"><img alt="Python 3.10+" src="https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white"></p>
<p align="center"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-green.svg"></p>
<p align="center"><img alt="NumPy" src="https://img.shields.io/badge/NumPy-%3E%3D1.26-013243?logo=numpy&logoColor=white"></p>
<p align="center"><img alt="OpenCV" src="https://img.shields.io/badge/OpenCV-%3E%3D4.10-5C3EE8?logo=opencv&logoColor=white"></p>
<p align="center"><img alt="Pillow" src="https://img.shields.io/badge/Pillow-%3E%3D10.1-yellow"></p>

## Requirements

- Python 3.10+
- A terminal with ANSI escape support (truecolor for color output)

## Install

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

On macOS or Linux, activate with `source .venv/bin/activate`.

On Debian, first install the system packages:

```bash
sudo apt install -y python3-venv libgl1 libglib2.0-0
```

Use `/` in file paths, and run `python imissu.py --help` to list all options.

## Usage

```bat
python imissu.py
python imissu.py path\to\clip.mp4
python imissu.py --fill --speed 1
```

The first command plays the bundled `video.mp4`.

Press `Ctrl+C` to stop.

| Option | Default | Description |
| --- | --- | --- |
| `video` | `video.mp4` next to the script | Video file to play |
| `--width N` | terminal width | Maximum columns |
| `--speed X` | `0.5` | Playback multiplier (`1` is normal speed) |
| `--aspect X` | `2` | Font cell height divided by width |
| `--chars STR` | `" .:;i!+*oxOX#%MW@"` | ASCII characters from dark to bright |
| `--invert` | off | Reverse brightness for light backgrounds |
| `--fill` | off | Center-crop to fill the terminal |
| `--mono` | off | Disable color |

## Export

```bash
python export.py demo.gif
python export.py demo.mp4
```

MP4 export needs ffmpeg (`sudo apt install ffmpeg`) and keeps the original sound at the default speed. Options: `--width`, `--fps`, `--speed`, `--mono`, `--invert`.

## Troubleshooting

- **"Please run this in Windows Terminal or modern Windows CMD."** The console cannot enable ANSI mode.
- **"Cannot read video."** Check the path and that OpenCV can decode the format.
- **Choppy playback.** Try `--mono` or a smaller `--width`.
- **Picture looks stretched.** Adjust `--aspect`.
- **No sound.** Audio playback is not supported.

## Development

```bat
pip install -r requirements-dev.txt
python -m unittest discover -s tests -v
ruff check .
```

## License

[MIT](LICENSE) for the source code. `video.mp4` is not covered by it.
