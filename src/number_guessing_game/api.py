"""FastAPI web backend for the Number Guessing Game."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
import random
from typing import Callable
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from number_guessing_game.engine import evaluate_guess
from number_guessing_game.models import (
    DIFFICULTIES,
    Difficulty,
    GameOutcome,
    GuessFeedback,
    resolve_difficulty,
)
from number_guessing_game.storage import ResultsStore, compute_stats

DEFAULT_RESULTS_PATH = Path("game_results.csv")


class StartGameRequest(BaseModel):
    difficulty: str = "medium"


class GuessRequest(BaseModel):
    guess: int


@dataclass
class GameSession:
    game_id: str
    difficulty: Difficulty
    secret: int
    attempts: int = 0
    guesses: list[dict[str, object]] = field(default_factory=list)
    finished: bool = False
    outcome: GameOutcome | None = None


def create_app(
    store: ResultsStore | None = None,
    rng: Callable[[int, int], int] | None = None,
) -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(title="Number Guessing Game API", version="1.0.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    results_store = store or ResultsStore(DEFAULT_RESULTS_PATH)
    rng_fn = rng or random.randint
    sessions: dict[str, GameSession] = {}

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/difficulties")
    def list_difficulties() -> list[dict[str, object]]:
        return [
            {
                "key": diff.key,
                "name": diff.name,
                "max_num": diff.max_num,
                "max_attempts": diff.max_attempts,
            }
            for diff in DIFFICULTIES.values()
        ]

    @app.post("/api/games")
    def start_game(payload: StartGameRequest) -> dict[str, object]:
        difficulty = resolve_difficulty(payload.difficulty)
        if difficulty is None:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid difficulty '{payload.difficulty}'. Choose easy, medium, or hard.",
            )

        game_id = uuid4().hex
        secret = rng_fn(1, difficulty.max_num)
        session = GameSession(
            game_id=game_id,
            difficulty=difficulty,
            secret=secret,
        )
        sessions[game_id] = session

        return {
            "game_id": game_id,
            "difficulty": difficulty.name,
            "max_num": difficulty.max_num,
            "max_attempts": difficulty.max_attempts,
            "attempts": 0,
            "attempts_left": difficulty.max_attempts,
            "guesses": [],
            "finished": False,
        }

    @app.post("/api/games/{game_id}/guess")
    def submit_guess(game_id: str, payload: GuessRequest) -> dict[str, object]:
        session = sessions.get(game_id)
        if session is None:
            raise HTTPException(status_code=404, detail="Game session not found.")
        if session.finished:
            raise HTTPException(status_code=400, detail="This game has already finished.")

        guess = payload.guess
        max_num = session.difficulty.max_num
        if guess < 1 or guess > max_num:
            raise HTTPException(
                status_code=400,
                detail=f"Please guess a number between 1 and {max_num}.",
            )

        session.attempts += 1
        feedback = evaluate_guess(guess, session.secret)
        session.guesses.append({"guess": guess, "feedback": feedback.value})

        if feedback is GuessFeedback.CORRECT:
            session.finished = True
            session.outcome = GameOutcome.WON
            results_store.record_round(
                difficulty=session.difficulty.name,
                max_num=max_num,
                secret=session.secret,
                attempts=session.attempts,
                max_attempts=session.difficulty.max_attempts,
                outcome=GameOutcome.WON,
            )
        elif session.attempts >= session.difficulty.max_attempts:
            session.finished = True
            session.outcome = GameOutcome.LOST
            results_store.record_round(
                difficulty=session.difficulty.name,
                max_num=max_num,
                secret=session.secret,
                attempts=session.attempts,
                max_attempts=session.difficulty.max_attempts,
                outcome=GameOutcome.LOST,
            )

        return {
            "game_id": session.game_id,
            "guess": guess,
            "feedback": feedback.value,
            "attempts": session.attempts,
            "attempts_left": session.difficulty.max_attempts - session.attempts,
            "max_attempts": session.difficulty.max_attempts,
            "finished": session.finished,
            "outcome": session.outcome.value if session.outcome else None,
            "secret": session.secret if session.finished else None,
            "guesses": session.guesses,
        }

    @app.get("/api/stats")
    def get_stats() -> dict[str, object]:
        results = results_store.load_results()
        stats = compute_stats(results)
        recent = [
            {
                "timestamp": r.timestamp,
                "difficulty": r.difficulty,
                "max_num": r.max_num,
                "secret": r.secret,
                "attempts": r.attempts,
                "max_attempts": r.max_attempts,
                "outcome": r.outcome.value,
            }
            for r in reversed(results[-20:])
        ]
        return {
            "total_games": stats.total_games,
            "wins": stats.wins,
            "losses": stats.losses,
            "win_rate": round(stats.win_rate, 1),
            "best_attempts": stats.best_attempts,
            "best_by_difficulty": stats.best_by_difficulty,
            "recent_games": recent,
        }

    return app


app = create_app()
