import { useEffect, useState } from 'react';

function ScoreRing({ score, size = 200, strokeWidth = 8, label = 'Score' }) {
  const [offset, setOffset] = useState(0);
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
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div className="score-ring-value">
        <span className="score-ring-number" style={{ color: colorValue }}>{score}</span>
        <span className="score-ring-label">{label}</span>
      </div>
    </div>
  );
}

export default function SecurityScanner({ score, vulnerabilities }) {
  const rating = score >= 80 ? 'Good' : score >= 50 ? 'Moderate' : 'Poor';
  const ratingClass = score >= 80 ? 'good' : score >= 50 ? 'moderate' : 'poor';

  const severityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  vulnerabilities.forEach(v => { severityCounts[v.severity] = (severityCounts[v.severity] || 0) + 1; });

  const typeLabels = {
    'no-license': 'Missing License',
    'no-description': 'No Description',
    'stale-repo': 'Stale Repository',
    'high-issue-ratio': 'High Issue Ratio',
    'stale-fork': 'Stale Fork',
    'no-security-policy': 'No Security Policy',
  };

  return (
    <div className="security-layout animate-fade-in">
      <div className="glass-card-static security-score-card">
        <ScoreRing score={score} label="Security" />
        <div className={`security-rating ${ratingClass}`} style={{ marginTop: 16 }}>
          {rating} Security
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 8 }}>
          {vulnerabilities.length} total findings
        </p>
      </div>

      <div>
        <div className="vuln-summary stagger-children">
          {Object.entries(severityCounts).map(([sev, count]) => (
            <div key={sev} className="vuln-summary-item">
              <div className="vuln-summary-count" style={{ color: sev === 'critical' || sev === 'high' ? '#ef4444' : sev === 'medium' ? '#f59e0b' : 'var(--text-secondary)' }}>
                {count}
              </div>
              <div className="vuln-summary-label">{sev}</div>
            </div>
          ))}
        </div>

        <div className="vuln-list stagger-children">
          {vulnerabilities.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--accent-emerald)', fontWeight: 600, fontSize: '1.1rem' }}>✓ No vulnerabilities found</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 8 }}>Great security posture!</p>
            </div>
          ) : (
            vulnerabilities.map((v, i) => (
              <div key={i} className="vuln-card">
                <span className={`severity-badge ${v.severity}`}>{v.severity}</span>
                <div className="vuln-content">
                  <div className="vuln-type">{typeLabels[v.type] || v.type}</div>
                  <div className="vuln-desc">{v.description}</div>
                  <div className="vuln-repo">📁 {v.repo}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
