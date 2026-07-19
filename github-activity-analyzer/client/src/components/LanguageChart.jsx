const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  Scala: '#c22d40',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Lua: '#000080',
  R: '#198CE7',
  MATLAB: '#e16737',
  Jupyter: '#F37626',
  Dockerfile: '#384d54',
  Makefile: '#427819',
  Zig: '#ec915c',
  Elixir: '#6e4a7e',
  Haskell: '#5e5086',
};

function getColor(lang, idx) {
  return LANG_COLORS[lang] || `hsl(${(idx * 47) % 360}, 65%, 55%)`;
}

export default function LanguageChart({ languages }) {
  const entries = Object.entries(languages || {});
  const totalLangs = entries.length;

  // Donut chart calculations
  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;
  const segments = entries.slice(0, 10).map(([lang, pct], i) => {
    const dashLength = (pct / 100) * circumference;
    const offset = -accumulated;
    accumulated += dashLength;
    return { lang, pct, dashLength, offset, color: getColor(lang, i) };
  });

  return (
    <div className="language-grid animate-fade-in">
      <div className="glass-card-static">
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>
          Language Distribution
        </h3>
        <div className="lang-bars stagger-children">
          {entries.slice(0, 12).map(([lang, pct], i) => (
            <div key={lang} className="lang-bar-item">
              <span className="lang-bar-name">{lang}</span>
              <div className="lang-bar-track">
                <div
                  className="lang-bar-fill"
                  style={{
                    width: `${Math.max(pct, 2)}%`,
                    backgroundColor: getColor(lang, i),
                    animationDelay: `${i * 0.08}s`
                  }}
                >
                  {pct > 8 && <span className="lang-bar-pct">{pct}%</span>}
                </div>
              </div>
              {pct <= 8 && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', minWidth: 40 }}>{pct}%</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card-static donut-chart-container">
        <div className="donut-chart">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <circle cx="110" cy="110" r={radius} fill="none" stroke="var(--bg-elevated)" strokeWidth="24" />
            {segments.map((seg, i) => (
              <circle
                key={seg.lang}
                cx="110" cy="110" r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="24"
                strokeDasharray={`${seg.dashLength} ${circumference - seg.dashLength}`}
                strokeDashoffset={seg.offset}
                style={{
                  transition: 'stroke-dashoffset 1s ease-out',
                  transitionDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </svg>
          <div className="donut-center">
            <div className="donut-total">{totalLangs}</div>
            <div className="donut-label">Languages</div>
          </div>
        </div>

        <div className="donut-legend">
          {entries.slice(0, 8).map(([lang, pct], i) => (
            <div key={lang} className="donut-legend-item">
              <div className="donut-legend-dot" style={{ backgroundColor: getColor(lang, i) }} />
              <span className="donut-legend-name">{lang}</span>
              <span className="donut-legend-pct">{pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
