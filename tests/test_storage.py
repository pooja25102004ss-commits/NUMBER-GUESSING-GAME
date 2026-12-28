"""Unit tests for CSV storage, table formatting, and statistics."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest

_SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from number_guessing_game.models import GameOutcome, RoundResult
from number_guessing_game.storage import (
    CSV_HEADERS,
    ResultsStore,
    compute_stats,
    format_table_lines,
)


class TestFormatTableLines(unittest.TestCase):
    def test_empty_rows_returns_empty_list(self) -> None:
        self.assertEqual(format_table_lines([]), [])

    def test_formats_bordered_ascii_table(self) -> None:
        rows = [
            ["name", "score"],
            ["Easy", "4"],
            ["Medium", "6"],
        ]
        lines = format_table_lines(rows)
        self.assertEqual(
            lines,
            [
                "+--------+-------+",
                "| name   | score |",
                "+--------+-------+",
                "| Easy   | 4     |",
                "| Medium | 6     |",
                "+--------+-------+",
            ],
        )


class TestResultsStore(unittest.TestCase):
    def test_missing_file_returns_empty(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = ResultsStore(Path(tmp) / "missing.csv")
            self.assertEqual(store.load_raw_rows(), [])
            self.assertEqual(store.load_results(), [])

    def test_record_round_creates_csv_and_table(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            csv_path = Path(tmp) / "game_results.csv"
            store = ResultsStore(csv_path)

            store.record_round(
                difficulty="Easy",
                max_num=50,
                secret=25,
                attempts=4,
                max_attempts=10,
                outcome=GameOutcome.WON,
                timestamp="2026-12-28 10:00:00",
            )

            self.assertTrue(csv_path.exists())
            self.assertTrue(store.table_path.exists())

            raw_rows = store.load_raw_rows()
            self.assertEqual(raw_rows[0], CSV_HEADERS)
            self.assertEqual(len(raw_rows), 2)

            results = store.load_results()
            self.assertEqual(len(results), 1)
            self.assertEqual(results[0].outcome, GameOutcome.WON)
            self.assertEqual(results[0].attempts, 4)

    def test_append_handles_file_without_trailing_newline(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            csv_path = Path(tmp) / "game_results.csv"
            csv_path.write_text(
                ",".join(CSV_HEADERS) + "\n2026-12-28 10:00:00,Easy,50,12,3,10,Won",
                encoding="utf-8",
            )
            store = ResultsStore(csv_path)
            store.record_round(
                difficulty="Hard",
                max_num=200,
                secret=150,
                attempts=8,
                max_attempts=8,
                outcome=GameOutcome.LOST,
                timestamp="2026-12-28 10:05:00",
            )

            results = store.load_results()
            self.assertEqual(len(results), 2)
            self.assertEqual(results[1].difficulty, "Hard")
            self.assertEqual(results[1].outcome, GameOutcome.LOST)


class TestComputeStats(unittest.TestCase):
    def test_empty_stats(self) -> None:
        stats = compute_stats([])
        self.assertEqual(stats.total_games, 0)
        self.assertEqual(stats.win_rate, 0.0)
        self.assertIsNone(stats.best_attempts)
        self.assertEqual(stats.best_by_difficulty, {})

    def test_mixed_results_stats(self) -> None:
        results = [
            RoundResult("2026-12-28 10:00:00", "Easy", 50, 10, 5, 10, GameOutcome.WON),
            RoundResult("2026-12-28 10:01:00", "Easy", 50, 20, 3, 10, GameOutcome.WON),
            RoundResult("2026-12-28 10:02:00", "Hard", 200, 99, 8, 8, GameOutcome.LOST),
        ]
        stats = compute_stats(results)
        self.assertEqual(stats.total_games, 3)
        self.assertEqual(stats.wins, 2)
        self.assertEqual(stats.losses, 1)
        self.assertAlmostEqual(stats.win_rate, 66.6666, places=3)
        self.assertEqual(stats.best_attempts, 3)
        self.assertEqual(stats.best_by_difficulty, {"Easy": 3})


if __name__ == "__main__":
    unittest.main()
