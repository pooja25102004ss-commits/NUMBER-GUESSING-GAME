"""Unit tests for the FastAPI web backend."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest

from fastapi.testclient import TestClient

_SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from number_guessing_game.api import create_app
from number_guessing_game.storage import ResultsStore


class TestAPI(unittest.TestCase):
    def test_difficulties_endpoint(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            client = TestClient(create_app(store=ResultsStore(Path(tmp) / "res.csv")))
            resp = client.get("/api/difficulties")
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertEqual([d["name"] for d in data], ["Easy", "Medium", "Hard"])

    def test_play_win_and_record_stats(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = ResultsStore(Path(tmp) / "res.csv")
            client = TestClient(create_app(store=store, rng=lambda _a, _b: 42))

            start = client.post("/api/games", json={"difficulty": "easy"}).json()
            game_id = start["game_id"]

            # Out-of-range guess returns 400 and does not consume an attempt
            bad = client.post(f"/api/games/{game_id}/guess", json={"guess": 999})
            self.assertEqual(bad.status_code, 400)

            low = client.post(f"/api/games/{game_id}/guess", json={"guess": 20}).json()
            self.assertEqual(low["feedback"], "too_low")
            self.assertEqual(low["attempts"], 1)
            self.assertFalse(low["finished"])

            win = client.post(f"/api/games/{game_id}/guess", json={"guess": 42}).json()
            self.assertEqual(win["feedback"], "correct")
            self.assertTrue(win["finished"])
            self.assertEqual(win["outcome"], "Won")
            self.assertEqual(win["secret"], 42)

            stats = client.get("/api/stats").json()
            self.assertEqual(stats["total_games"], 1)
            self.assertEqual(stats["wins"], 1)
            self.assertEqual(stats["best_attempts"], 2)


if __name__ == "__main__":
    unittest.main()
