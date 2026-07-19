import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  githubId: { type: Number },
  username: { type: String, required: true, unique: true, index: true },
  avatarUrl: String,
  name: String,
  bio: String,
  location: String,
  publicRepos: { type: Number, default: 0 },
  followers: { type: Number, default: 0 },
  following: { type: Number, default: 0 },
  profileUrl: String,
  createdAt: Date,
  lastAnalyzed: { type: Date, default: Date.now }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
