"""Module execution entrypoint for `python -m number_guessing_game`."""

import sys

from number_guessing_game.cli import main

if __name__ == "__main__":
    sys.exit(main())
