export default function ProfileCard({ user, analysis }) {
  const formatNum = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n;
  };

  return (
    <div className="glass-card profile-card">
      <div className="profile-avatar-wrapper">
        <div className="profile-avatar-glow" />
        <img className="profile-avatar" src={user.avatarUrl} alt={user.name} />
      </div>
      <div className="profile-info">
        <h2 className="profile-name">{user.name || user.username}</h2>
        <p className="profile-username">@{user.username}</p>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
        {user.location && (
          <p className="profile-location">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {user.location}
          </p>
        )}
      </div>
      <div className="profile-stats">
        <div className="profile-stat">
          <div className="profile-stat-value">{formatNum(user.publicRepos)}</div>
          <div className="profile-stat-label">Repos</div>
        </div>
        <div className="profile-stat">
          <div className="profile-stat-value">{formatNum(user.followers)}</div>
          <div className="profile-stat-label">Followers</div>
        </div>
        <div className="profile-stat">
          <div className="profile-stat-value">{formatNum(user.following)}</div>
          <div className="profile-stat-label">Following</div>
        </div>
        <div className="profile-stat">
          <div className="profile-stat-value">{formatNum(analysis.totalStars)}</div>
          <div className="profile-stat-label">Stars</div>
        </div>
      </div>
    </div>
  );
}
