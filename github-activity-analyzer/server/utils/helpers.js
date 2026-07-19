export function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

export function calculateDaysSince(date) {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function groupCommitsByDate(commits) {
  const grouped = {};
  commits.forEach(commit => {
    const date = commit.commit?.author?.date?.split('T')[0];
    if (date) {
      grouped[date] = (grouped[date] || 0) + 1;
    }
  });
  return Object.entries(grouped)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
