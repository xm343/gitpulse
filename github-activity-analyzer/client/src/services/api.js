// In production, set VITE_API_URL to your Render backend URL (e.g. https://gitpulse-api.onrender.com/api)
// In development, Vite proxy handles /api → localhost:5000
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(url) {
  const res = await fetch(`${BASE_URL}${url}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export function analyzeUser(username) {
  return request(`/analyze/${encodeURIComponent(username)}`);
}

export function getRepos(username) {
  return request(`/repos/${encodeURIComponent(username)}`);
}

export function getSecurity(username) {
  return request(`/security/${encodeURIComponent(username)}`);
}

export function getLanguages(username) {
  return request(`/languages/${encodeURIComponent(username)}`);
}

export function getCommits(username) {
  return request(`/commits/${encodeURIComponent(username)}`);
}

export function getProductivity(username) {
  return request(`/productivity/${encodeURIComponent(username)}`);
}

export function getSummary(username) {
  return request(`/summary/${encodeURIComponent(username)}`);
}
