import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  username: { type: String, required: true, index: true },
  analyzedAt: { type: Date, default: Date.now },
  securityScore: { type: Number, min: 0, max: 100 },
  productivityScore: { type: Number, min: 0, max: 100 },
  languageBreakdown: { type: Map, of: Number },
  commitFrequency: [{
    date: String,
    count: Number
  }],
  repoInsights: [{
    name: String,
    description: String,
    stars: Number,
    forks: Number,
    issues: Number,
    language: String,
    lastUpdated: Date,
    healthScore: Number,
    url: String
  }],
  vulnerabilities: [{
    type: { type: String },
    severity: { type: String, enum: ['critical', 'high', 'medium', 'low'] },
    description: String,
    repo: String
  }],
  aiSummary: String,
  totalCommits: { type: Number, default: 0 },
  totalStars: { type: Number, default: 0 },
  totalForks: { type: Number, default: 0 }
}, { timestamps: true });

// TTL: auto-delete after 1 hour
analysisSchema.index({ analyzedAt: 1 }, { expireAfterSeconds: 3600 });

const Analysis = mongoose.model('Analysis', analysisSchema);
export default Analysis;
