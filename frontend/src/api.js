const STORAGE_KEY = "number_guessing_game_results_v1";

const DIFFICULTIES = [
  { key: "1", name: "Easy", max_num: 50, max_attempts: 10 },
  { key: "2", name: "Medium", max_num: 100, max_attempts: 7 },
  { key: "3", name: "Hard", max_num: 200, max_attempts: 8 },
];

const activeSessions = new Map();

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(results) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export async function fetchDifficulties() {
  return DIFFICULTIES;
}

export async function startGame(difficultyName) {
  const normalized = String(difficultyName || "medium").trim().toLowerCase();
  const diff =
    DIFFICULTIES.find((d) => d.name.toLowerCase() === normalized || d.key === normalized) ||
    DIFFICULTIES[1];

  const gameId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  const secret = Math.floor(Math.random() * diff.max_num) + 1;

  activeSessions.set(gameId, {
    game_id: gameId,
    difficulty: diff,
    secret,
    attempts: 0,
    guesses: [],
    finished: false,
    outcome: null,
  });

  return {
    game_id: gameId,
    difficulty: diff.name,
    max_num: diff.max_num,
    max_attempts: diff.max_attempts,
    attempts: 0,
    attempts_left: diff.max_attempts,
    guesses: [],
    finished: false,
  };
}

export async function submitGuess(gameId, guess) {
  const session = activeSessions.get(gameId);
  if (!session) {
    throw new Error("Game session not found. Please start a new round.");
  }
  if (session.finished) {
    throw new Error("This game has already finished.");
  }

  const maxNum = session.difficulty.max_num;
  if (!Number.isInteger(guess) || guess < 1 || guess > maxNum) {
    throw new Error(`Please guess a number between 1 and ${maxNum}.`);
  }

  session.attempts += 1;
  let feedback = "correct";
  if (guess < session.secret) {
    feedback = "too_low";
  } else if (guess > session.secret) {
    feedback = "too_high";
  }

  session.guesses = [...session.guesses, { guess, feedback }];

  if (feedback === "correct") {
    session.finished = true;
    session.outcome = "Won";
  } else if (session.attempts >= session.difficulty.max_attempts) {
    session.finished = true;
    session.outcome = "Lost";
  }

  if (session.finished) {
    const history = loadHistory();
    history.push({
      timestamp: formatTimestamp(),
      difficulty: session.difficulty.name,
      max_num: maxNum,
      secret: session.secret,
      attempts: session.attempts,
      max_attempts: session.difficulty.max_attempts,
      outcome: session.outcome,
    });
    saveHistory(history);
  }

  return {
    game_id: session.game_id,
    guess,
    feedback,
    attempts: session.attempts,
    attempts_left: session.difficulty.max_attempts - session.attempts,
    max_attempts: session.difficulty.max_attempts,
    finished: session.finished,
    outcome: session.outcome,
    secret: session.finished ? session.secret : null,
    guesses: session.guesses,
  };
}

export async function fetchStats() {
  const results = loadHistory();
  const total_games = results.length;
  const wonResults = results.filter((r) => r.outcome === "Won");
  const wins = wonResults.length;
  const losses = total_games - wins;
  const win_rate = total_games === 0 ? 0 : Math.round((wins / total_games) * 1000) / 10;
  const best_attempts =
    wonResults.length > 0 ? Math.min(...wonResults.map((r) => r.attempts)) : null;

  const best_by_difficulty = {};
  for (const r of wonResults) {
    const cur = best_by_difficulty[r.difficulty];
    if (cur === undefined || r.attempts < cur) {
      best_by_difficulty[r.difficulty] = r.attempts;
    }
  }

  return {
    total_games,
    wins,
    losses,
    win_rate,
    best_attempts,
    best_by_difficulty,
    recent_games: [...results].slice(-20).reverse(),
  };
}
