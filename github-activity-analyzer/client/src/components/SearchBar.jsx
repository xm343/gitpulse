import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    setRecent(stored);
  }, [loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !loading) {
      onSearch(query.trim());
    }
  };

  const handleRecentClick = (username) => {
    setQuery(username);
    onSearch(username);
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit}>
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M9 19c-5 0-9-4-9-9s4-9 9-9 9 4 9 9c0 2.2-.8 4.2-2.1 5.8"/>
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c2 0 3.8-.6 5.4-1.6"/>
            <line x1="19" y1="19" x2="23" y2="23"/>
            <circle cx="11" cy="11" r="8"/>
          </svg>
          <input
            id="search-input"
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter GitHub username..."
            disabled={loading}
            autoComplete="off"
          />
          <button id="search-btn" className="search-btn" type="submit" disabled={loading || !query.trim()}>
            {loading ? <div className="spinner" /> : null}
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </form>

      {recent.length > 0 && (
        <div className="recent-searches">
          <span className="recent-label">Recent:</span>
          {recent.map((u) => (
            <button key={u} className="recent-chip" onClick={() => handleRecentClick(u)}>
              {u}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
