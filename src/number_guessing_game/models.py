"""Domain models and difficulty definitions for the Number Guessing Game."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class GameOutcome(str, Enum):
    """Possible outcomes for a completed round."""

    WON = "Won"
    LOST = "Lost"


class GuessFeedback(str, Enum):
    """Comparison result for a single player guess."""

    TOO_LOW = "too_low"
    TOO_HIGH = "too_high"
    CORRECT = "correct"


@dataclass(frozen=True, slots=True)
class Difficulty:
    """Configuration for a game difficulty tier."""

    key: str
    name: str
    max_num: int
    max_attempts: int


DIFFICULTIES: dict[str, Difficulty] = {
    "1": Difficulty(key="1", name="Easy", max_num=50, max_attempts=10),
    "2": Difficulty(key="2", name="Medium", max_num=100, max_attempts=7),
    "3": Difficulty(key="3", name="Hard", max_num=200, max_attempts=8),
}

_NAME_TO_DIFFICULTY: dict[str, Difficulty] = {
    diff.name.lower(): diff for diff in DIFFICULTIES.values()
}


def resolve_difficulty(value: str) -> Difficulty | None:
    """Resolve a difficulty key ('1'-'3') or name ('easy'/'medium'/'hard')."""
    normalized = value.strip().lower()
    if normalized in DIFFICULTIES:
        return DIFFICULTIES[normalized]
    return _NAME_TO_DIFFICULTY.get(normalized)


@dataclass(frozen=True, slots=True)
class RoundResult:
    """Immutable record of a single completed game round."""

    timestamp: str
    difficulty: str
    max_num: int
    secret: int
    attempts: int
    max_attempts: int
    outcome: GameOutcome

    def to_csv_row(self) -> list[str]:
        """Serialize this result into a CSV row matching CSV_HEADERS."""
        return [
            self.timestamp,
            self.difficulty,
            str(self.max_num),
            str(self.secret),
            str(self.attempts),
            str(self.max_attempts),
            self.outcome.value,
        ]

    @classmethod
    def from_csv_row(cls, row: list[str]) -> RoundResult:
        """Parse a CSV data row into a RoundResult."""
        if len(row) != 7:
            raise ValueError(f"Expected 7 columns in CSV row, got {len(row)}: {row}")
        return cls(
            timestamp=row[0],
            difficulty=row[1],
            max_num=int(row[2]),
            secret=int(row[3]),
            attempts=int(row[4]),
            max_attempts=int(row[5]),
            outcome=GameOutcome(row[6]),
        )


@dataclass(frozen=True, slots=True)
class GameStats:
    """Aggregated statistics computed across saved rounds."""

    total_games: int
    wins: int
    losses: int
    win_rate: float
    best_attempts: int | None
    best_by_difficulty: dict[str, int]
