"""Unit tests for the CLI entrypoint."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

_SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from number_guessing_game.cli import main
from number_guessing_game.models import GameOutcome
from number_guessing_game.storage import ResultsStore


class TestCLI(unittest.TestCase):
    def test_stats_flag_on_empty_store(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            csv_path = Path(tmp) / "results.csv"
            outputs: list[str] = []
            code = main(
                ["--stats", "--results-file", str(csv_path)],
                output_fn=outputs.append,
            )
            self.assertEqual(code, 0)
            self.assertEqual(outputs, ["No saved results yet."])

    def test_stats_flag_with_existing_results(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            csv_path = Path(tmp) / "results.csv"
            store = ResultsStore(csv_path)
            store.record_round(
                difficulty="Medium",
                max_num=100,
                secret=42,
                attempts=4,
                max_attempts=7,
                outcome=GameOutcome.WON,
                timestamp="2026-12-28 10:00:00",
            )
            outputs: list[str] = []
            code = main(
                ["--stats", "--results-file", str(csv_path)],
                output_fn=outputs.append,
            )
            self.assertEqual(code, 0)
            report = "\n".join(outputs)
            self.assertIn("Summary: 1 game(s) | 1 won | 0 lost | Win rate: 100.0%", report)
            self.assertIn("Best score overall: 4 attempt(s)", report)

    def test_interactive_game_with_preset_difficulty_and_no_save(self) -> None:
        inputs = iter(["42", "n"])
        outputs: list[str] = []
        with patch("number_guessing_game.engine.random.randint", return_value=42):
            code = main(
                ["--difficulty", "easy", "--no-save"],
                input_fn=lambda _: next(inputs),
                output_fn=outputs.append,
            )
        self.assertEqual(code, 0)
        joined = "\n".join(outputs)
        self.assertIn("Congratulations! You guessed 42 in 1 attempt(s)!", joined)
        self.assertIn("Thanks for playing!", joined)

    def test_eof_exits_gracefully(self) -> None:
        outputs: list[str] = []

        def raise_eof(_prompt: str) -> str:
            raise EOFError

        code = main(
            ["--difficulty", "medium", "--no-save"],
            input_fn=raise_eof,
            output_fn=outputs.append,
        )
        self.assertEqual(code, 130)
        self.assertTrue(any("Game interrupted" in msg for msg in outputs))


if __name__ == "__main__":
    unittest.main()
