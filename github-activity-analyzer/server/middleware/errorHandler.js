export const errorHandler = (err, req, res, _next) => {
  console.error('❌ Error:', err.message);

  if (err.response?.status === 403) {
    return res.status(429).json({
      error: 'GitHub API rate limit exceeded. Please try again later or add a GITHUB_TOKEN to .env.',
      rateLimited: true
    });
  }

  if (err.response?.status === 404) {
    return res.status(404).json({ error: 'GitHub user not found.' });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
