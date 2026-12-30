export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  status: () => request('/api/status'),
  channels: () => request('/api/channels'),
  joinChannel: (channelId) =>
    request('/api/voice/join', {
      method: 'POST',
      body: JSON.stringify({ channelId }),
    }),
  leaveChannel: () => request('/api/voice/leave', { method: 'POST' }),

  search: (q, source) =>
    request(`/api/search?q=${encodeURIComponent(q)}&source=${encodeURIComponent(source)}`),

  play: (payload) =>
    request('/api/player/play', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggle: () => request('/api/player/toggle', { method: 'POST' }),
  skip: () => request('/api/player/skip', { method: 'POST' }),
  previous: () => request('/api/player/previous', { method: 'POST' }),
  stop: () => request('/api/player/stop', { method: 'POST' }),
  setVolume: (volume) =>
    request('/api/player/volume', {
      method: 'POST',
      body: JSON.stringify({ volume }),
    }),
  cycleLoop: () => request('/api/player/loop', { method: 'POST' }),
  toggleShuffle: () => request('/api/player/shuffle', { method: 'POST' }),

  removeQueueItem: (uid) =>
    request(`/api/queue/${encodeURIComponent(uid)}`, { method: 'DELETE' }),
  moveQueueItem: (fromIndex, toIndex) =>
    request('/api/queue/move', {
      method: 'POST',
      body: JSON.stringify({ fromIndex, toIndex }),
    }),
  clearQueue: () => request('/api/queue/clear', { method: 'POST' }),
};
