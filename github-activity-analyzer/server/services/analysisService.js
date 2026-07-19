import {
  fetchUserProfile,
  fetchUserRepos,
  fetchRepoLanguages,
  fetchRepoCommits,
  fetchRepoContents
} from './githubService.js';
import { calculateDaysSince, clamp, groupCommitsByDate } from '../utils/helpers.js';

// In-memory cache fallback when MongoDB is unavailable
const memoryCache = new Map();

export async function analyzeUser(username) {
  // Check memory cache (5 min TTL)
  const cached = memoryCache.get(username);
  if (cached && Date.now() - cached.timestamp < 300000) {
    console.log(`📦 Returning cached analysis for ${username}`);
    return cached.data;
  }

  console.log(`🔍 Starting analysis for ${username}...`);

  // 1. Fetch user profile
  const profile = await fetchUserProfile(username);
  const user = {
    githubId: profile.id,
    username: profile.login,
    avatarUrl: profile.avatar_url,
    name: profile.name || profile.login,
    bio: profile.bio || '',
    location: profile.location || '',
    publicRepos: profile.public_repos,
    followers: profile.followers,
    following: profile.following,
    profileUrl: profile.html_url,
    createdAt: profile.created_at
  };

  // 2. Fetch repos
  console.log(`📂 Fetching repos for ${username}...`);
  const repos = await fetchUserRepos(username);

  // 3. Analyze languages across all repos (limit to top 15 repos to stay in rate limits)
  console.log(`🔤 Analyzing languages...`);
  const langTotals = {};
  const reposToAnalyze = repos.slice(0, 15);
  const langResults = await Promise.all(
    reposToAnalyze.map(r => fetchRepoLanguages(username, r.name))
  );
  langResults.forEach(langData => {
    Object.entries(langData).forEach(([lang, bytes]) => {
      langTotals[lang] = (langTotals[lang] || 0) + bytes;
    });
  });
  const totalBytes = Object.values(langTotals).reduce((a, b) => a + b, 0) || 1;
  const languageBreakdown = {};
  Object.entries(langTotals)
    .sort((a, b) => b[1] - a[1])
    .forEach(([lang, bytes]) => {
      languageBreakdown[lang] = Math.round((bytes / totalBytes) * 1000) / 10;
    });

  // 4. Fetch commits for top repos
  console.log(`📊 Analyzing commit frequency...`);
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const sinceDate = oneYearAgo.toISOString();

  const commitResults = await Promise.all(
    reposToAnalyze.slice(0, 10).map(r => fetchRepoCommits(username, r.name, sinceDate))
  );
  const allCommits = commitResults.flat();
  const commitFrequency = groupCommitsByDate(allCommits);
  const totalCommits = allCommits.length;

  // 5. Repository insights
  console.log(`📋 Generating repo insights...`);
  const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);

  const repoInsights = repos.slice(0, 20).map(r => {
    const daysSinceUpdate = calculateDaysSince(r.updated_at);
    const hasDescription = r.description ? 10 : 0;
    const hasLicense = r.license ? 15 : 0;
    const starsScore = Math.min(r.stargazers_count * 2, 25);
    const freshnessScore = daysSinceUpdate < 30 ? 25 : daysSinceUpdate < 180 ? 15 : daysSinceUpdate < 365 ? 5 : 0;
    const issueRatio = r.open_issues_count > 0 && r.stargazers_count > 0
      ? Math.max(0, 25 - Math.floor((r.open_issues_count / Math.max(r.stargazers_count, 1)) * 25))
      : 25;
    const healthScore = clamp(hasDescription + hasLicense + starsScore + freshnessScore + issueRatio, 0, 100);

    return {
      name: r.name,
      description: r.description || 'No description',
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      issues: r.open_issues_count || 0,
      language: r.language || 'Unknown',
      lastUpdated: r.updated_at,
      healthScore,
      url: r.html_url
    };
  });

  // 6. Security vulnerability scan
  console.log(`🔒 Running security scan...`);
  const vulnerabilities = [];

  for (const r of repos.slice(0, 20)) {
    if (!r.license) {
      vulnerabilities.push({
        type: 'no-license',
        severity: 'low',
        description: `Repository has no license — others cannot legally use or contribute to this code.`,
        repo: r.name
      });
    }
    if (!r.description) {
      vulnerabilities.push({
        type: 'no-description',
        severity: 'low',
        description: `Repository lacks a description — makes it harder for others to understand the project.`,
        repo: r.name
      });
    }
    const daysSinceUpdate = calculateDaysSince(r.updated_at);
    if (daysSinceUpdate > 730) {
      vulnerabilities.push({
        type: 'stale-repo',
        severity: 'medium',
        description: `Repository hasn't been updated in over ${Math.floor(daysSinceUpdate / 365)} years — may contain outdated dependencies.`,
        repo: r.name
      });
    }
    if (r.open_issues_count > 10 && r.stargazers_count > 0) {
      const ratio = r.open_issues_count / Math.max(r.stargazers_count, 1);
      if (ratio > 0.5) {
        vulnerabilities.push({
          type: 'high-issue-ratio',
          severity: 'medium',
          description: `High ratio of open issues (${r.open_issues_count}) relative to stars (${r.stargazers_count}) — may indicate unmaintained code.`,
          repo: r.name
        });
      }
    }
    if (r.fork) {
      // Forked repos without recent updates may have diverged
      const daysSincePush = calculateDaysSince(r.pushed_at);
      if (daysSincePush > 365) {
        vulnerabilities.push({
          type: 'stale-fork',
          severity: 'low',
          description: `Forked repository hasn't been pushed to in over a year — may be out of sync with upstream.`,
          repo: r.name
        });
      }
    }
  }

  // Check for security policy in top repos
  for (const r of reposToAnalyze.slice(0, 5)) {
    const securityFile = await fetchRepoContents(username, r.name, 'SECURITY.md');
    if (!securityFile && r.stargazers_count > 5) {
      vulnerabilities.push({
        type: 'no-security-policy',
        severity: 'medium',
        description: `Popular repository lacks a SECURITY.md file — no clear vulnerability reporting process.`,
        repo: r.name
      });
    }
  }

  // Calculate security score
  const severityWeights = { critical: 20, high: 15, medium: 8, low: 3 };
  const totalPenalty = vulnerabilities.reduce((sum, v) => sum + (severityWeights[v.severity] || 3), 0);
  const securityScore = clamp(100 - totalPenalty, 0, 100);

  // 7. Productivity score
  console.log(`⚡ Calculating productivity score...`);
  const commitScore = clamp(Math.floor((totalCommits / 365) * 100), 0, 100);
  const repoActivityScore = clamp(
    repos.filter(r => calculateDaysSince(r.updated_at) < 90).length * 10,
    0, 100
  );
  const communityScore = clamp(
    Math.floor(Math.log2(totalStars + 1) * 8 + Math.log2(totalForks + 1) * 5),
    0, 100
  );
  const productivityScore = clamp(
    Math.round(commitScore * 0.4 + repoActivityScore * 0.3 + communityScore * 0.3),
    0, 100
  );

  // 8. AI Summary
  console.log(`🤖 Generating AI summary...`);
  const topLangs = Object.entries(languageBreakdown).slice(0, 3).map(([l]) => l);
  const accountAge = Math.floor(calculateDaysSince(profile.created_at) / 365);
  const activeRepos = repos.filter(r => calculateDaysSince(r.updated_at) < 90).length;

  const aiSummary = generateAISummary({
    user, topLangs, accountAge, totalCommits, totalStars, totalForks,
    activeRepos, repoCount: repos.length, productivityScore, securityScore,
    vulnerabilities, languageBreakdown
  });

  const analysis = {
    username,
    analyzedAt: new Date(),
    securityScore,
    productivityScore,
    languageBreakdown,
    commitFrequency,
    repoInsights,
    vulnerabilities,
    aiSummary,
    totalCommits,
    totalStars,
    totalForks
  };

  // Cache in memory
  memoryCache.set(username, { data: { user, analysis }, timestamp: Date.now() });
  console.log(`✅ Analysis complete for ${username}`);

  return { user, analysis };
}

function generateAISummary({ user, topLangs, accountAge, totalCommits, totalStars, totalForks, activeRepos, repoCount, productivityScore, securityScore, vulnerabilities }) {
  const name = user.name || user.username;
  const langText = topLangs.length > 0
    ? `primarily works with ${topLangs.join(', ')}`
    : 'has a diverse technology stack';

  let activityLevel = 'moderately active';
  if (productivityScore >= 80) activityLevel = 'highly productive';
  else if (productivityScore >= 60) activityLevel = 'actively engaged';
  else if (productivityScore < 30) activityLevel = 'relatively quiet';

  let securityText = 'maintains good security practices';
  if (securityScore < 50) securityText = 'could benefit from improved security practices';
  else if (securityScore < 75) securityText = 'has room for improvement in security hygiene';

  const criticalVulns = vulnerabilities.filter(v => v.severity === 'critical' || v.severity === 'high');

  let summary = `## Developer Profile: ${name}\n\n`;
  summary += `${name} is a${accountAge > 0 ? `n experienced developer with ${accountAge}+ years` : ' developer'} on GitHub who ${langText}. `;
  summary += `With ${repoCount} public repositories, ${totalStars} stars, and ${totalForks} forks, they have built a ${totalStars > 100 ? 'notable' : totalStars > 10 ? 'growing' : 'developing'} presence in the open-source community.\n\n`;

  summary += `### Activity & Productivity\n`;
  summary += `${name} is ${activityLevel} with ${totalCommits} commits analyzed in the past year across their repositories. `;
  summary += `${activeRepos} out of ${repoCount} repositories show recent activity (updated in the last 90 days). `;
  summary += `Their productivity score of **${productivityScore}/100** reflects their ${productivityScore >= 70 ? 'strong' : productivityScore >= 40 ? 'moderate' : 'developing'} commitment to coding.\n\n`;

  summary += `### Security Assessment\n`;
  summary += `With a security score of **${securityScore}/100**, ${name} ${securityText}. `;
  if (criticalVulns.length > 0) {
    summary += `There are ${criticalVulns.length} high-priority issues that should be addressed. `;
  }
  summary += `${vulnerabilities.length} total findings were identified across their repositories.\n\n`;

  summary += `### Recommendations\n`;
  if (securityScore < 80) {
    summary += `- Add license files to repositories to clarify usage rights\n`;
    summary += `- Include descriptions in all repositories for better discoverability\n`;
  }
  if (productivityScore < 60) {
    summary += `- Increase commit frequency to build a stronger contribution history\n`;
    summary += `- Focus on maintaining and updating existing repositories\n`;
  }
  if (vulnerabilities.filter(v => v.type === 'no-security-policy').length > 0) {
    summary += `- Add SECURITY.md files to popular repositories\n`;
  }
  summary += `- Continue contributing to open-source projects to grow community engagement\n`;

  return summary;
}
