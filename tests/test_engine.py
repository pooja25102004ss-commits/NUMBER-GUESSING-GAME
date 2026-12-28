"""Unit tests for the gameplay engine."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest

_SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from number_guessing_game.engine import choose_difficulty, evaluate_guess, play_round
from number_guessing_game.models import DIFFICULTIES, GameOutcome, GuessFeedback
from number_guessing_game.storage import ResultsStore


class TestEvaluateGuess(unittest.TestCase):
    def test_too_low(self) -> None:
        self.assertIs(evaluate_guess(10, 42), GuessFeedback.TOO_LOW)

    def test_too_high(self) -> None:
        self.assertIs(evaluate_guess(99, 42), GuessFeedback.TOO_HIGH)

    def test_correct(self) -> None:
        self.assertIs(evaluate_guess(42, 42), GuessFeedback.CORRECT)


class TestChooseDifficulty(unittest.TestCase):
    def test_default_choice_returns_medium(self) -> None:
        outputs: list[str] = []
        diff = choose_difficulty(input_fn=lambda _: "", output_fn=outputs.append)
        self.assertEqual(diff, DIFFICULTIES["2"])

    def test_retries_on_invalid_input(self) -> None:
        inputs = iter(["invalid", "9", "hard"])
        outputs: list[str] = []
        diff = choose_difficulty(
            input_fn=lambda _: next(inputs),
            output_fn=outputs.append,
        )
        self.assertEqual(diff, DIFFICULTIES["3"])
        self.assertTrue(any("Invalid choice" in msg for msg in outputs))


class TestPlayRound(unittest.TestCase):
    def test_win_updates_best_score_and_persists_result(self) -> None:
        inputs = iter(["abc", "0", "999", "25", "75", "50"])
        outputs: list[str] = []
        with tempfile.TemporaryDirectory() as tmp:
            store = ResultsStore(Path(tmp) / "results.csv")
            best_score, saved = play_round(
                difficulty=DIFFICULTIES["2"],
                best_score=None,
                store=store,
                rng=lambda _a, _b: 50,
                input_fn=lambda _: next(inputs),
                output_fn=outputs.append,
            )

            self.assertEqual(best_score, 3)
            self.assertIsNotNone(saved)
            assert saved is not None
            self.assertEqual(saved.outcome, GameOutcome.WON)
            self.assertEqual(saved.attempts, 3)
            self.assertEqual(saved.secret, 50)
            self.assertEqual(len(store.load_results()), 1)
            self.assertTrue(any("Too low!" in msg for msg in outputs))
            self.assertTrue(any("Too high!" in msg for msg in outputs))
            self.assertTrue(any("New best score: 3" in msg for msg in outputs))

    def test_loss_after_exhausting_attempts(self) -> None:
        difficulty = DIFFICULTIES["2"]  # 7 attempts
        inputs = iter(["1"] * difficulty.max_attempts)
        outputs: list[str] = []
        with tempfile.TemporaryDirectory() as tmp:
            store = ResultsStore(Path(tmp) / "results.csv")
            best_score, saved = play_round(
                difficulty=difficulty,
                best_score=4,
                store=store,
                rng=lambda _a, _b: 99,
                input_fn=lambda _: next(inputs),
                output_fn=outputs.append,
            )

            self.assertEqual(best_score, 4)
            self.assertIsNotNone(saved)
            assert saved is not None
            self.assertEqual(saved.outcome, GameOutcome.LOST)
            self.assertEqual(saved.attempts, difficulty.max_attempts)
            self.assertTrue(any("Game over! The number was 99." in msg for msg in outputs))


if __name__ == "__main__":
    unittest.main()
