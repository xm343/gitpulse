export default function OverviewPanel({ user, analysis }) {
  const formatNum = (n) => {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n;
  };

  return (
    <div className="overview-grid stagger-children">
      <div className="glass-card overview-stat-card cyan">
        <div className="overview-stat-header">
          <span className="overview-stat-label">Security Score</span>
          <div className="overview-stat-icon cyan">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>
        <div className="overview-stat-value" style={{ color: analysis.securityScore >= 80 ? '#10b981' : analysis.securityScore >= 50 ? '#f59e0b' : '#ef4444' }}>
          {analysis.securityScore}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
        </div>
        <div className="overview-stat-sub">{analysis.vulnerabilities.length} issues found</div>
      </div>

      <div className="glass-card overview-stat-card emerald">
        <div className="overview-stat-header">
          <span className="overview-stat-label">Productivity</span>
          <div className="overview-stat-icon emerald">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          </div>
        </div>
        <div className="overview-stat-value" style={{ color: '#10b981' }}>
          {analysis.productivityScore}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
        </div>
        <div className="overview-stat-sub">{analysis.totalCommits} commits analyzed</div>
      </div>

      <div className="glass-card overview-stat-card amber">
        <div className="overview-stat-header">
          <span className="overview-stat-label">Total Stars</span>
          <div className="overview-stat-icon amber">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
          </div>
        </div>
        <div className="overview-stat-value" style={{ color: '#f59e0b' }}>
          {formatNum(analysis.totalStars)}
        </div>
        <div className="overview-stat-sub">Across {user.publicRepos} repositories</div>
      </div>

      <div className="glass-card overview-stat-card red">
        <div className="overview-stat-header">
          <span className="overview-stat-label">Total Forks</span>
          <div className="overview-stat-icon red">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><line x1="12" y1="12" x2="12" y2="15"/></svg>
          </div>
        </div>
        <div className="overview-stat-value" style={{ color: '#ef4444' }}>
          {formatNum(analysis.totalForks)}
        </div>
        <div className="overview-stat-sub">{Object.keys(analysis.languageBreakdown).length} languages used</div>
      </div>
    </div>
  );
}
