import { analyzeUser } from '../services/analysisService.js';
import Analysis from '../models/Analysis.js';
import User from '../models/User.js';

async function getCachedOrAnalyze(username) {
  // Try MongoDB cache first
  try {
    const cached = await Analysis.findOne({ username }).sort({ analyzedAt: -1 });
    if (cached && Date.now() - cached.analyzedAt < 3600000) {
      const user = await User.findOne({ username });
      if (user) {
        console.log(`📦 Returning DB-cached analysis for ${username}`);
        return { user: user.toObject(), analysis: cached.toObject() };
      }
    }
  } catch (e) {
    // MongoDB not available, continue with fresh analysis
  }

  // Run fresh analysis
  const result = await analyzeUser(username);

  // Try to save to MongoDB
  try {
    await User.findOneAndUpdate(
      { username },
      result.user,
      { upsert: true, new: true }
    );
    await Analysis.create(result.analysis);
  } catch (e) {
    console.log('⚠️  Could not save to MongoDB, using memory cache');
  }

  return result;
}

export async function fullAnalysis(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getRepos(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({ repos: result.analysis.repoInsights });
  } catch (error) {
    next(error);
  }
}

export async function getSecurity(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({
      securityScore: result.analysis.securityScore,
      vulnerabilities: result.analysis.vulnerabilities
    });
  } catch (error) {
    next(error);
  }
}

export async function getLanguages(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({ languages: result.analysis.languageBreakdown });
  } catch (error) {
    next(error);
  }
}

export async function getCommits(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({
      commitFrequency: result.analysis.commitFrequency,
      totalCommits: result.analysis.totalCommits
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductivity(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({ productivityScore: result.analysis.productivityScore });
  } catch (error) {
    next(error);
  }
}

export async function getSummary(req, res, next) {
  try {
    const { username } = req.params;
    const result = await getCachedOrAnalyze(username);
    res.json({ aiSummary: result.analysis.aiSummary });
  } catch (error) {
    next(error);
  }
}
