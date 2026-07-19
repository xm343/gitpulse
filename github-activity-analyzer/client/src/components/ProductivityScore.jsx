import { useEffect, useState } from 'react';

function ScoreRing({ score, size = 200, label = 'Productivity' }) {
  const [offset, setOffset] = useState(0);
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const colorClass = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';
  const colorValue = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (score / 100) * circumference);
    }, 100);
    return () => clearTimeout(timer);
  }, [score, circumference]);

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <div className={`score-ring-glow ${colorClass}`} />
      <svg width={size} height={size}>
        <circle className="score-ring-bg" cx={center} cy={center} r={radius} />
        <circle
          className={`score-ring-progress ${colorClass}`}
          cx={center} cy={center} r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-ring-value">
        <span className="score-ring-number" style={{ color: colorValue }}>{score}</span>
        <span className="score-ring-label">{label}</span>
      </div>
    </div>
  );
}

export default function ProductivityScore({ score, analysis }) {
  // Calculate sub-scores
  const totalCommits = analysis.totalCommits || 0;
  const commitScore = Math.min(Math.floor((totalCommits / 365) * 100), 100);
  const repoCount = (analysis.repoInsights || []).length;
  const activeRepos = (analysis.repoInsights || []).filter(r => {
    const days = (Date.now() - new Date(r.lastUpdated).getTime()) / (1000 * 60 * 60 * 24);
    return days < 90;
  }).length;
  const repoActivityScore = Math.min(activeRepos * 10, 100);
  const communityScore = Math.min(
    Math.floor(Math.log2((analysis.totalStars || 0) + 1) * 8 + Math.log2((analysis.totalForks || 0) + 1) * 5),
    100
  );

  const getMotivation = (s) => {
    if (s >= 90) return "🔥 Outstanding! You're a GitHub powerhouse. Keep up the incredible work!";
    if (s >= 75) return "💪 Impressive productivity! You're making a strong impact in the open-source community.";
    if (s >= 60) return "👍 Good momentum! Consistent contributions are building your developer profile.";
    if (s >= 40) return "🌱 Growing steadily. Try to increase commit frequency and engage with the community more.";
    return "🚀 Just getting started! Every commit counts — keep building and sharing your work.";
  };

  return (
    <div className="productivity-layout animate-fade-in">
      <div className="glass-card-static productivity-gauge">
        <ScoreRing score={score} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 16 }}>
          Composite productivity rating
        </p>
      </div>

      <div className="productivity-breakdown stagger-children">
        <div className="glass-card breakdown-item">
          <div className="breakdown-header">
            <span className="breakdown-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round" style={{ marginRight: 8, verticalAlign: -2 }}>
                <circle cx="12" cy="12" r="4"/><line x1="1" y1="12" x2="7" y2="12"/><line x1="17" y1="12" x2="23" y2="12"/>
              </svg>
              Commit Frequency
            </span>
            <span className="breakdown-value">{commitScore}/100</span>
          </div>
          <div className="breakdown-bar-track">
            <div className="breakdown-bar-fill" style={{ width: `${commitScore}%`, animationDelay: '0.2s' }} />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
            {totalCommits} commits in the last year ({(totalCommits / 365).toFixed(1)}/day avg)
          </p>
        </div>

        <div className="glass-card breakdown-item">
          <div className="breakdown-header">
            <span className="breakdown-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2" strokeLinecap="round" style={{ marginRight: 8, verticalAlign: -2 }}>
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
              Repository Activity
            </span>
            <span className="breakdown-value">{repoActivityScore}/100</span>
          </div>
          <div className="breakdown-bar-track">
            <div className="breakdown-bar-fill" style={{ width: `${repoActivityScore}%`, animationDelay: '0.4s', background: 'linear-gradient(135deg, #7c3aed, #a78bfa)' }} />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
            {activeRepos} of {repoCount} repos active in last 90 days
          </p>
        </div>

        <div className="glass-card breakdown-item">
          <div className="breakdown-header">
            <span className="breakdown-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" strokeWidth="2" strokeLinecap="round" style={{ marginRight: 8, verticalAlign: -2 }}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Community Engagement
            </span>
            <span className="breakdown-value">{communityScore}/100</span>
          </div>
          <div className="breakdown-bar-track">
            <div className="breakdown-bar-fill" style={{ width: `${communityScore}%`, animationDelay: '0.6s', background: 'linear-gradient(135deg, #10b981, #34d399)' }} />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
            {analysis.totalStars} stars, {analysis.totalForks} forks earned
          </p>
        </div>

        <div className="productivity-text">
          <p>{getMotivation(score)}</p>
        </div>
      </div>
    </div>
  );
}
