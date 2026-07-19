import { useState, useEffect } from 'react';
import { analyzeUser } from './services/api.js';
import SearchBar from './components/SearchBar.jsx';
import ProfileCard from './components/ProfileCard.jsx';
import TabNavigation from './components/TabNavigation.jsx';
import OverviewPanel from './components/OverviewPanel.jsx';
import SecurityScanner from './components/SecurityScanner.jsx';
import LanguageChart from './components/LanguageChart.jsx';
import CommitHeatmap from './components/CommitHeatmap.jsx';
import ProductivityScore from './components/ProductivityScore.jsx';
import RepoInsights from './components/RepoInsights.jsx';
import AISummary from './components/AISummary.jsx';
import LoadingSkeleton from './components/LoadingSkeleton.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'security', label: 'Security', icon: 'shield' },
  { id: 'languages', label: 'Languages', icon: 'code' },
  { id: 'commits', label: 'Commits', icon: 'git' },
  { id: 'productivity', label: 'Productivity', icon: 'zap' },
  { id: 'repos', label: 'Repos', icon: 'folder' },
  { id: 'ai-summary', label: 'AI Summary', icon: 'sparkles' },
];

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loadingStep, setLoadingStep] = useState('');

  const handleSearch = async (username) => {
    setLoading(true);
    setError(null);
    setData(null);
    setActiveTab('overview');

    const steps = [
      'Fetching profile...',
      'Scanning repositories...',
      'Analyzing languages...',
      'Computing commit frequency...',
      'Running security scan...',
      'Calculating productivity score...',
      'Generating AI summary...'
    ];

    let stepIdx = 0;
    const stepInterval = setInterval(() => {
      if (stepIdx < steps.length) {
        setLoadingStep(steps[stepIdx]);
        stepIdx++;
      }
    }, 1500);

    try {
      const result = await analyzeUser(username);
      setData(result);

      // Save to recent searches
      const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
      const updated = [username, ...recent.filter(u => u !== username)].slice(0, 5);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to analyze user. Please try again.');
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setLoadingStep('');
    }
  };

  const renderTab = () => {
    if (!data) return null;
    const { user, analysis } = data;

    switch (activeTab) {
      case 'overview':
        return <OverviewPanel user={user} analysis={analysis} />;
      case 'security':
        return <SecurityScanner score={analysis.securityScore} vulnerabilities={analysis.vulnerabilities} />;
      case 'languages':
        return <LanguageChart languages={analysis.languageBreakdown} />;
      case 'commits':
        return <CommitHeatmap commits={analysis.commitFrequency} totalCommits={analysis.totalCommits} />;
      case 'productivity':
        return <ProductivityScore score={analysis.productivityScore} analysis={analysis} />;
      case 'repos':
        return <RepoInsights repos={analysis.repoInsights} />;
      case 'ai-summary':
        return <AISummary summary={analysis.aiSummary} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-logo">
          <svg className="app-logo-icon" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22" stroke="url(#logoGrad)" strokeWidth="2.5" fill="none"/>
            <path d="M16 24C16 19.6 19.6 16 24 16s8 3.6 8 8-3.6 8-8 8" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" fill="none"/>
            <circle cx="24" cy="24" r="3" fill="url(#logoGrad)"/>
            <path d="M32 16l4-4M12 36l4-4M36 32l4 4M8 12l4 4" stroke="url(#logoGrad)" strokeWidth="1.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48">
                <stop stopColor="#00d4ff"/>
                <stop offset="1" stopColor="#7c3aed"/>
              </linearGradient>
            </defs>
          </svg>
          <h1>GitPulse</h1>
        </div>
        <p className="app-subtitle">Analyze GitHub profiles for security, productivity, and code insights</p>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {loading && (
        <LoadingSkeleton step={loadingStep} />
      )}

      {error && (
        <div className="glass-card error-card animate-scale-in">
          <div className="error-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </div>
          <h3 className="error-title">Analysis Failed</h3>
          <p className="error-message">{error}</p>
        </div>
      )}

      {data && !loading && (
        <div className="animate-fade-in">
          <ProfileCard user={data.user} analysis={data.analysis} />
          <TabNavigation tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
          <div className="tab-content" key={activeTab}>
            {renderTab()}
          </div>
        </div>
      )}

      {!data && !loading && !error && (
        <div className="hero-section">
          <div className="hero-features stagger-children">
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <h3 className="hero-feature-title">Security Scan</h3>
              <p className="hero-feature-desc">Detect vulnerabilities, missing licenses, and security policy gaps</p>
            </div>
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              </div>
              <h3 className="hero-feature-title">Language Analysis</h3>
              <p className="hero-feature-desc">Visualize language distribution across all repositories</p>
            </div>
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h3 className="hero-feature-title">Commit Insights</h3>
              <p className="hero-feature-desc">Track contribution patterns with interactive heatmaps</p>
            </div>
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </div>
              <h3 className="hero-feature-title">Productivity Score</h3>
              <p className="hero-feature-desc">Get a composite score based on activity and engagement</p>
            </div>
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              </div>
              <h3 className="hero-feature-title">Repo Insights</h3>
              <p className="hero-feature-desc">Health scores, stars, forks, and activity metrics per repo</p>
            </div>
            <div className="glass-card hero-feature">
              <div className="hero-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
              </div>
              <h3 className="hero-feature-title">AI Summary</h3>
              <p className="hero-feature-desc">AI-generated developer profile and recommendations</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
