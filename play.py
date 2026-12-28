"""Convenience launcher to run the game without installing the package."""

from __future__ import annotations

from pathlib import Path
import sys

_SRC_DIR = Path(__file__).resolve().parent / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from number_guessing_game.cli import main  # noqa: E402

if __name__ == "__main__":
    sys.exit(main())
