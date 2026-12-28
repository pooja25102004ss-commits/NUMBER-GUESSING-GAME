"""Persistence and reporting utilities for game results."""

from __future__ import annotations

import csv
from datetime import datetime
from pathlib import Path
from typing import Sequence

from number_guessing_game.models import GameOutcome, GameStats, RoundResult

CSV_HEADERS: list[str] = [
    "timestamp",
    "difficulty",
    "max_num",
    "secret",
    "attempts",
    "max_attempts",
    "outcome",
]


def format_table_lines(rows: Sequence[Sequence[str]]) -> list[str]:
    """Format tabular rows into an ASCII box-drawn table.

    Time: O(r * c) | Space: O(r * c), where r = rows and c = columns.
    """
    if not rows:
        return []

    num_cols = len(rows[0])
    col_widths = [
        max(len(str(row[col])) for row in rows if col < len(row))
        for col in range(num_cols)
    ]
    border = "+-" + "-+-".join("-" * w for w in col_widths) + "-+"
    fmt = "| " + " | ".join(f"{{:<{w}}}" for w in col_widths) + " |"

    lines = [border, fmt.format(*rows[0]), border]
    for row in rows[1:]:
        lines.append(fmt.format(*row))
    lines.append(border)
    return lines


def compute_stats(results: Sequence[RoundResult]) -> GameStats:
    """Compute aggregate win/loss and best-score metrics from round results."""
    total = len(results)
    if total == 0:
        return GameStats(
            total_games=0,
            wins=0,
            losses=0,
            win_rate=0.0,
            best_attempts=None,
            best_by_difficulty={},
        )

    won_results = [r for r in results if r.outcome == GameOutcome.WON]
    wins = len(won_results)
    losses = total - wins
    win_rate = (wins / total) * 100.0
    best_attempts = min((r.attempts for r in won_results), default=None)

    best_by_difficulty: dict[str, int] = {}
    for result in won_results:
        current = best_by_difficulty.get(result.difficulty)
        if current is None or result.attempts < current:
            best_by_difficulty[result.difficulty] = result.attempts

    return GameStats(
        total_games=total,
        wins=wins,
        losses=losses,
        win_rate=win_rate,
        best_attempts=best_attempts,
        best_by_difficulty=best_by_difficulty,
    )


class ResultsStore:
    """Manages reading and writing game results to CSV and formatted text tables."""

    def __init__(self, csv_path: Path, table_path: Path | None = None) -> None:
        self.csv_path = Path(csv_path)
        self.table_path = (
            Path(table_path)
            if table_path is not None
            else self.csv_path.with_name(f"{self.csv_path.stem}_table.txt")
        )

    def load_raw_rows(self) -> list[list[str]]:
        """Load non-empty rows (including header) from the CSV file."""
        if not self.csv_path.exists():
            return []
        with self.csv_path.open(mode="r", newline="", encoding="utf-8") as file:
            return [row for row in csv.reader(file) if any(cell.strip() for cell in row)]

    def load_results(self) -> list[RoundResult]:
        """Load and parse all saved RoundResult records, skipping the header."""
        rows = self.load_raw_rows()
        if not rows:
            return []
        data_rows = rows[1:] if rows[0] == CSV_HEADERS else rows
        return [RoundResult.from_csv_row(row) for row in data_rows]

    def append_result(self, result: RoundResult) -> None:
        """Append a single RoundResult to CSV and refresh the ASCII table file."""
        self.csv_path.parent.mkdir(parents=True, exist_ok=True)
        file_exists = self.csv_path.exists()
        is_empty = (not file_exists) or self.csv_path.stat().st_size == 0

        needs_newline = False
        if not is_empty:
            with self.csv_path.open(mode="rb") as check_file:
                check_file.seek(-1, 2)
                needs_newline = check_file.read(1) not in (b"\n", b"\r")

        with self.csv_path.open(mode="a", newline="", encoding="utf-8") as file:
            if needs_newline:
                file.write("\n")
            writer = csv.writer(file)
            if is_empty:
                writer.writerow(CSV_HEADERS)
            writer.writerow(result.to_csv_row())
            file.flush()

        self.save_table_file()

    def record_round(
        self,
        difficulty: str,
        max_num: int,
        secret: int,
        attempts: int,
        max_attempts: int,
        outcome: GameOutcome,
        timestamp: str | None = None,
    ) -> RoundResult:
        """Create and persist a RoundResult with the current timestamp."""
        ts = timestamp or datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        result = RoundResult(
            timestamp=ts,
            difficulty=difficulty,
            max_num=max_num,
            secret=secret,
            attempts=attempts,
            max_attempts=max_attempts,
            outcome=outcome,
        )
        self.append_result(result)
        return result

    def save_table_file(self) -> None:
        """Write a formatted ASCII table snapshot alongside the CSV file."""
        rows = self.load_raw_rows()
        if not rows:
            return
        self.table_path.parent.mkdir(parents=True, exist_ok=True)
        self.table_path.write_text(
            "\n".join(format_table_lines(rows)) + "\n",
            encoding="utf-8",
        )
