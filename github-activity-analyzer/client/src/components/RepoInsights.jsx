import { useState, useMemo } from 'react';

export default function RepoInsights({ repos }) {
  const [sortBy, setSortBy] = useState('stars');

  const sortedRepos = useMemo(() => {
    const sorted = [...(repos || [])];
    sorted.sort((a, b) => {
      if (sortBy === 'stars') return b.stars - a.stars;
      if (sortBy === 'forks') return b.forks - a.forks;
      if (sortBy === 'health') return b.healthScore - a.healthScore;
      if (sortBy === 'recent') return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      return 0;
    });
    return sorted;
  }, [repos, sortBy]);

  const timeAgo = (date) => {
    const days = Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
    if (days < 1) return 'Today';
    if (days < 30) return `${days}d ago`;
    if (days < 365) return `${Math.floor(days / 30)}mo ago`;
    return `${Math.floor(days / 365)}y ago`;
  };

  return (
    <div className="animate-fade-in">
      <div className="repo-controls">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginRight: 4 }}>Sort by:</span>
        {['stars', 'forks', 'health', 'recent'].map(s => (
          <button
            key={s}
            className={`repo-sort-btn ${sortBy === s ? 'active' : ''}`}
            onClick={() => setSortBy(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="repo-grid stagger-children">
        {sortedRepos.map((repo) => (
          <div key={repo.name} className="glass-card repo-card">
            <div className="repo-card-header">
              <span className="repo-card-name">{repo.name}</span>
              <span className="repo-card-lang">{repo.language}</span>
            </div>
            <p className="repo-card-desc">{repo.description}</p>
            <div className="repo-card-stats">
              <span className="repo-card-stat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
                {repo.stars}
              </span>
              <span className="repo-card-stat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><line x1="12" y1="12" x2="12" y2="15"/></svg>
                {repo.forks}
              </span>
              <span className="repo-card-stat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {repo.issues}
              </span>
              <span className="repo-card-stat" style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>
                {timeAgo(repo.lastUpdated)}
              </span>
            </div>
            <div className="repo-health">
              <span className="repo-health-label">Health</span>
              <div className="repo-health-bar">
                <div
                  className={`repo-health-fill ${repo.healthScore >= 70 ? 'good' : repo.healthScore >= 40 ? 'moderate' : 'poor'}`}
                  style={{ width: `${repo.healthScore}%` }}
                />
              </div>
              <span className="repo-health-value" style={{
                color: repo.healthScore >= 70 ? '#10b981' : repo.healthScore >= 40 ? '#f59e0b' : '#ef4444'
              }}>
                {repo.healthScore}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
