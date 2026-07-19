export default function LoadingSkeleton({ step }) {
  return (
    <div className="loading-overlay">
      <div className="loading-spinner-lg" />
      <p className="loading-text">Analyzing GitHub profile...</p>
      {step && (
        <div className="loading-steps">
          <div className="loading-step active">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            {step}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, width: '100%', marginTop: 24 }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="skeleton skeleton-text sm" style={{ width: '60%' }} />
            <div className="skeleton skeleton-text lg" style={{ marginTop: 12 }} />
            <div className="skeleton skeleton-text md" style={{ marginTop: 8 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
