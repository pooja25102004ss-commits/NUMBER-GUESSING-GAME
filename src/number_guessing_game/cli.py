"""Command-line interface for the Number Guessing Game."""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Callable, Sequence

from number_guessing_game import __version__
from number_guessing_game.engine import (
    choose_difficulty,
    format_results_report,
    play_round,
)
from number_guessing_game.models import resolve_difficulty
from number_guessing_game.storage import ResultsStore

DEFAULT_RESULTS_PATH = Path("game_results.csv")


def build_parser() -> argparse.ArgumentParser:
    """Create the CLI argument parser."""
    parser = argparse.ArgumentParser(
        prog="number-guessing-game",
        description="Interactive CLI Number Guessing Game with difficulty tiers and CSV statistics.",
    )
    parser.add_argument(
        "-d",
        "--difficulty",
        help="Difficulty level: 1/easy, 2/medium, or 3/hard. Prompts interactively if omitted.",
    )
    parser.add_argument(
        "--results-file",
        type=Path,
        default=DEFAULT_RESULTS_PATH,
        help=f"Path to the CSV results file (default: {DEFAULT_RESULTS_PATH}).",
    )
    parser.add_argument(
        "--no-save",
        action="store_true",
        help="Play without saving results to disk.",
    )
    parser.add_argument(
        "--stats",
        action="store_true",
        help="Display saved results and summary statistics, then exit.",
    )
    parser.add_argument(
        "-V",
        "--version",
        action="version",
        version=f"%(prog)s {__version__}",
    )
    return parser


def main(
    argv: Sequence[str] | None = None,
    input_fn: Callable[[str], str] = input,
    output_fn: Callable[[str], None] = print,
) -> int:
    """Run the Number Guessing Game CLI and return an exit code."""
    parser = build_parser()
    args = parser.parse_args(list(argv) if argv is not None else None)

    store = None if args.no_save else ResultsStore(args.results_file)

    if args.stats:
        if store is None:
            output_fn("Cannot display stats when --no-save is enabled.")
            return 1
        output_fn(format_results_report(store))
        return 0

    preset_difficulty = None
    if args.difficulty is not None:
        preset_difficulty = resolve_difficulty(args.difficulty)
        if preset_difficulty is None:
            parser.error(
                f"Invalid difficulty '{args.difficulty}'. Choose 1/easy, 2/medium, or 3/hard."
            )

    output_fn("=== Number Guessing Game ===")
    best_score: int | None = None

    try:
        while True:
            difficulty = (
                preset_difficulty
                if preset_difficulty is not None
                else choose_difficulty(input_fn=input_fn, output_fn=output_fn)
            )
            best_score, _ = play_round(
                difficulty=difficulty,
                best_score=best_score,
                store=store,
                input_fn=input_fn,
                output_fn=output_fn,
            )

            again = input_fn("\nPlay again? (y/n): ").strip().lower()
            if again not in ("y", "yes"):
                if store is not None:
                    output_fn(
                        f"Results saved to {store.csv_path}. Thanks for playing!"
                    )
                    output_fn(format_results_report(store))
                else:
                    output_fn("Thanks for playing!")
                break
    except (KeyboardInterrupt, EOFError):
        output_fn("\nGame interrupted. Goodbye!")
        return 130

    return 0
