"""Number Guessing Game package."""

from number_guessing_game.models import (
    DIFFICULTIES,
    Difficulty,
    GameOutcome,
    GameStats,
    GuessFeedback,
    RoundResult,
    resolve_difficulty,
)
from number_guessing_game.storage import ResultsStore, compute_stats, format_table_lines

__all__ = [
    "__version__",
    "DIFFICULTIES",
    "Difficulty",
    "GameOutcome",
    "GameStats",
    "GuessFeedback",
    "ResultsStore",
    "RoundResult",
    "compute_stats",
    "format_table_lines",
    "resolve_difficulty",
]

__version__ = "1.0.0"
