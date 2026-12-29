const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchDifficulties() {
  return request("/api/difficulties");
}

export function startGame(difficulty) {
  return request("/api/games", {
    method: "POST",
    body: JSON.stringify({ difficulty }),
  });
}

export function submitGuess(gameId, guess) {
  return request(`/api/games/${gameId}/guess`, {
    method: "POST",
    body: JSON.stringify({ guess }),
  });
}

export function fetchStats() {
  return request("/api/stats");
}
