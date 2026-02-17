const API_BASE = '/v1';

class APIError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function getToken() {
  return localStorage.getItem('bb_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new APIError(data.error || 'Request failed', res.status);
  }
  return data;
}

export const api = {
  // Auth
  register: (username, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),

  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  // Quiz
  getNextQuestion: (sessionId) =>
    request(`/quiz/next${sessionId ? `?sessionId=${sessionId}` : ''}`),

  submitAnswer: (payload) =>
    request('/quiz/answer', { method: 'POST', body: JSON.stringify(payload) }),

  getMetrics: () => request('/quiz/metrics'),

  // Leaderboard
  getScoreLeaderboard: () => request('/leaderboard/score'),
  getStreakLeaderboard: () => request('/leaderboard/streak'),
};

export { APIError };
