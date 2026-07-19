import { useMemo } from 'react';

export default function CommitHeatmap({ commits, totalCommits }) {
  const { grid, maxCount, longestStreak, avgPerDay } = useMemo(() => {
    // Build a map of date -> count
    const commitMap = {};
    (commits || []).forEach(c => { commitMap[c.date] = (commitMap[c.date] || 0) + c.count; });

    // Generate 52 weeks × 7 days grid
    const today = new Date();
    const cells = [];
    let max = 0;
    let streak = 0;
    let maxStreak = 0;
    let totalDays = 0;

    for (let w = 51; w >= 0; w--) {
      for (let d = 0; d < 7; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (w * 7 + (6 - d)));
        const key = date.toISOString().split('T')[0];
        const count = commitMap[key] || 0;
        if (count > max) max = count;
        if (count > 0) {
          streak++;
          if (streak > maxStreak) maxStreak = streak;
          totalDays++;
        } else {
          streak = 0;
        }
        cells.push({ date: key, count, dayOfWeek: date.getDay() });
      }
    }

    return {
      grid: cells,
      maxCount: max,
      longestStreak: maxStreak,
      avgPerDay: totalDays > 0 ? (totalCommits / 365).toFixed(1) : '0'
    };
  }, [commits, totalCommits]);

  const getLevel = (count) => {
    if (count === 0) return 0;
    if (maxCount === 0) return 0;
    const ratio = count / maxCount;
    if (ratio <= 0.15) return 1;
    if (ratio <= 0.35) return 2;
    if (ratio <= 0.55) return 3;
    if (ratio <= 0.8) return 4;
    return 5;
  };

  return (
    <div className="glass-card-static animate-fade-in">
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Contribution Activity</h3>

      <div className="heatmap-stats stagger-children">
        <div className="heatmap-stat">
          <div className="heatmap-stat-value">{totalCommits}</div>
          <div className="heatmap-stat-label">Total Commits</div>
        </div>
        <div className="heatmap-stat">
          <div className="heatmap-stat-value">{longestStreak}</div>
          <div className="heatmap-stat-label">Longest Streak</div>
        </div>
        <div className="heatmap-stat">
          <div className="heatmap-stat-value">{avgPerDay}</div>
          <div className="heatmap-stat-label">Avg / Day</div>
        </div>
      </div>

      <div className="heatmap-container">
        <div className="heatmap-grid">
          {grid.map((cell, i) => (
            <div
              key={i}
              className={`heatmap-cell level-${getLevel(cell.count)}`}
            >
              <div className="heatmap-tooltip">
                {cell.count} commit{cell.count !== 1 ? 's' : ''} on {cell.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap-legend">
        <span className="heatmap-legend-label">Less</span>
        {[0, 1, 2, 3, 4, 5].map(level => (
          <div key={level} className={`heatmap-legend-cell heatmap-cell level-${level}`} />
        ))}
        <span className="heatmap-legend-label">More</span>
      </div>
    </div>
  );
}
