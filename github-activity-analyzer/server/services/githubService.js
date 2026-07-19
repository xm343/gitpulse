import axios from 'axios';

const github = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github.v3+json',
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`
    })
  }
});

// Rate limit tracking
let rateLimitRemaining = null;

github.interceptors.response.use(response => {
  rateLimitRemaining = parseInt(response.headers['x-ratelimit-remaining'] || '60');
  if (rateLimitRemaining < 10) {
    console.warn(`⚠️  GitHub API rate limit low: ${rateLimitRemaining} requests remaining`);
  }
  return response;
});

export async function fetchUserProfile(username) {
  try {
    const { data } = await github.get(`/users/${username}`);
    return data;
  } catch (error) {
    console.error(`Failed to fetch profile for ${username}:`, error.message);
    throw error;
  }
}

export async function fetchUserRepos(username) {
  try {
    const { data } = await github.get(`/users/${username}/repos`, {
      params: { per_page: 100, sort: 'updated', direction: 'desc' }
    });
    return data;
  } catch (error) {
    console.error(`Failed to fetch repos for ${username}:`, error.message);
    return [];
  }
}

export async function fetchRepoLanguages(owner, repo) {
  try {
    const { data } = await github.get(`/repos/${owner}/${repo}/languages`);
    return data;
  } catch (error) {
    return {};
  }
}

export async function fetchRepoCommits(owner, repo, since) {
  try {
    const params = { per_page: 100 };
    if (since) params.since = since;
    const { data } = await github.get(`/repos/${owner}/${repo}/commits`, { params });
    return data;
  } catch (error) {
    return [];
  }
}

export async function fetchRepoContents(owner, repo, path = '') {
  try {
    const { data } = await github.get(`/repos/${owner}/${repo}/contents/${path}`);
    return data;
  } catch (error) {
    return null;
  }
}

export function getRateLimitRemaining() {
  return rateLimitRemaining;
}
