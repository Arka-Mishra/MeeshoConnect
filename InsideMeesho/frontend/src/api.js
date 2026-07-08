// In dev, the frontend (port 9080) and backend (port 8090) run separately, so we
// call the backend directly. In production (deployed as one service), the
// backend serves the built frontend and the API on the same origin, so a
// relative "/api" path works.
const BASE = import.meta.env.DEV ? 'http://localhost:8090/api' : '/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (payload) => req('/login', { method: 'POST', body: JSON.stringify(payload) }),
  getUsers: () => req('/users'),
  getUser: (id, viewerId) => req(`/users/${id}?viewerId=${viewerId ?? ''}`),
  getFeed: (viewerId) => req(`/posts?viewerId=${viewerId ?? ''}`),
  createPost: (payload) => req('/posts', { method: 'POST', body: JSON.stringify(payload) }),
  toggleLike: (postId, userId) => req(`/posts/${postId}/like`, { method: 'POST', body: JSON.stringify({ userId }) }),
  getComments: (postId) => req(`/posts/${postId}/comments`),
  addComment: (postId, userId, text, parentId) => req(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ userId, text, parentId }) }),
  deleteComment: (commentId, userId) => req(`/comments/${commentId}`, { method: 'DELETE', body: JSON.stringify({ userId }) }),
  getStories: () => req('/stories'),
  addStory: (payload) => req('/stories', { method: 'POST', body: JSON.stringify(payload) }),
  explore: (q) => req(`/explore?q=${encodeURIComponent(q || '')}`),
  trending: (viewerId) => req(`/trending?viewerId=${viewerId ?? ''}`),
};
