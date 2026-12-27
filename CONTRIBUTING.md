# Contributing

This repo has two halves that share one rendering algorithm: the Python CLI at
the root (`imissu.py`, `export.py`) and the browser studio in `web/`. Keep them
consistent — a ramp/rendering change usually belongs in both, with tests on both
sides (Python `tests/` and web `lib/*.test.ts` / `e2e/`).

1. Create a branch and install `requirements-dev.txt` (and, for web work,
   `pnpm install` inside `web/`).
2. Keep existing command-line options and defaults backward compatible.
3. Add or update tests for behavior changes.
4. Run `python -m unittest discover -s tests` and `ruff check .`; for web
   changes also run `pnpm format:check`, `pnpm check`, and `pnpm test:e2e`
   inside `web/`.
5. Note user-visible changes in `CHANGELOG.md`, then open a pull request.
