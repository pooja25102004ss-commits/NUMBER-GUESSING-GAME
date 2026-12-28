"""Core gameplay engine for the Number Guessing Game."""

from __future__ import annotations

import random
from typing import Callable

from number_guessing_game.models import (
    DIFFICULTIES,
    Difficulty,
    GameOutcome,
    GuessFeedback,
    RoundResult,
    resolve_difficulty,
)
from number_guessing_game.storage import ResultsStore, compute_stats, format_table_lines


def evaluate_guess(guess: int, secret: int) -> GuessFeedback:
    """Compare a player's guess against the secret number."""
    if guess < secret:
        return GuessFeedback.TOO_LOW
    if guess > secret:
        return GuessFeedback.TOO_HIGH
    return GuessFeedback.CORRECT


def choose_difficulty(
    input_fn: Callable[[str], str] = input,
    output_fn: Callable[[str], None] = print,
) -> Difficulty:
    """Prompt the user to select a difficulty tier."""
    output_fn("\nChoose a difficulty:")
    for key, diff in DIFFICULTIES.items():
        output_fn(f"  {key}. {diff.name} (1-{diff.max_num}, {diff.max_attempts} attempts)")

    while True:
        choice = input_fn("Enter 1, 2, or 3 [default 2]: ").strip() or "2"
        difficulty = resolve_difficulty(choice)
        if difficulty is not None:
            return difficulty
        output_fn("Invalid choice. Please enter 1, 2, or 3.")


def play_round(
    difficulty: Difficulty,
    best_score: int | None = None,
    store: ResultsStore | None = None,
    rng: Callable[[int, int], int] | None = None,
    input_fn: Callable[[str], str] = input,
    output_fn: Callable[[str], None] = print,
) -> tuple[int | None, RoundResult | None]:
    """Play a single round of the Number Guessing Game.

    Returns a tuple of (updated_best_score, saved_round_result_or_none).
    """
    rng_fn = rng if rng is not None else random.randint
    secret = rng_fn(1, difficulty.max_num)
    attempts = 0

    output_fn(
        f"\n[{difficulty.name}] I'm thinking of a number between 1 and {difficulty.max_num}."
    )
    output_fn(f"You have {difficulty.max_attempts} attempts. Good luck!\n")

    while attempts < difficulty.max_attempts:
        remaining = difficulty.max_attempts - attempts
        raw = input_fn(
            f"Attempt {attempts + 1}/{difficulty.max_attempts} ({remaining} left) - Enter your guess: "
        ).strip()

        try:
            guess = int(raw)
        except ValueError:
            output_fn("Please enter a valid whole number.")
            continue

        if guess < 1 or guess > difficulty.max_num:
            output_fn(f"Please guess a number between 1 and {difficulty.max_num}.")
            continue

        attempts += 1
        feedback = evaluate_guess(guess, secret)

        if feedback is GuessFeedback.TOO_LOW:
            output_fn("Too low! Try again.")
        elif feedback is GuessFeedback.TOO_HIGH:
            output_fn("Too high! Try again.")
        else:
            output_fn(
                f"\nCongratulations! You guessed {secret} in {attempts} attempt(s)!"
            )
            saved = (
                store.record_round(
                    difficulty=difficulty.name,
                    max_num=difficulty.max_num,
                    secret=secret,
                    attempts=attempts,
                    max_attempts=difficulty.max_attempts,
                    outcome=GameOutcome.WON,
                )
                if store is not None
                else None
            )
            if best_score is None or attempts < best_score:
                best_score = attempts
                output_fn(f"New best score: {best_score} attempt(s)!")
            return best_score, saved

    output_fn(f"\nGame over! The number was {secret}.")
    saved = (
        store.record_round(
            difficulty=difficulty.name,
            max_num=difficulty.max_num,
            secret=secret,
            attempts=attempts,
            max_attempts=difficulty.max_attempts,
            outcome=GameOutcome.LOST,
        )
        if store is not None
        else None
    )
    return best_score, saved


def format_results_report(store: ResultsStore) -> str:
    """Build a human-readable report of saved results and aggregate stats."""
    rows = store.load_raw_rows()
    if not rows:
        return "No saved results yet."

    results = store.load_results()
    stats = compute_stats(results)
    lines = [
        f"\n=== Saved Results ({store.csv_path.name}) ===",
        *format_table_lines(rows),
        "",
        (
            f"Summary: {stats.total_games} game(s) | "
            f"{stats.wins} won | {stats.losses} lost | "
            f"Win rate: {stats.win_rate:.1f}%"
        ),
    ]
    if stats.best_attempts is not None:
        lines.append(f"Best score overall: {stats.best_attempts} attempt(s)")
    if stats.best_by_difficulty:
        breakdown = ", ".join(
            f"{diff}: {score}" for diff, score in sorted(stats.best_by_difficulty.items())
        )
        lines.append(f"Best by difficulty: {breakdown}")
    return "\n".join(lines)
