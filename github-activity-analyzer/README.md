# GitPulse — GitHub Activity Analyzer 🔬

A full-stack web application that analyzes GitHub profiles for security vulnerabilities, language usage, commit patterns, productivity scoring, and AI-generated insights.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js + Express.js (MVC Architecture)
- **Database:** MongoDB (Mongoose) — optional, works without DB too

## Features

- 🔒 **Security Scanner** — Detects missing licenses, stale repos, security policy gaps (VirusTotal-style)
- 📊 **Language Analytics** — Visual breakdown of languages across all repositories
- 📈 **Commit Heatmap** — GitHub-style contribution heatmap with streak tracking
- ⚡ **Productivity Score** — Composite score based on activity, repos, and community engagement
- 🤖 **AI Summary** — Auto-generated developer profile analysis with recommendations
- 📋 **Repository Insights** — Health scores, stars, forks, and metrics per repository

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (optional — app works without it using in-memory cache)
- GitHub Personal Access Token (optional — for higher API rate limits)

### Installation

```bash
cd github-activity-analyzer

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Configuration

Edit `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/github-analyzer
GITHUB_TOKEN=your_github_token_here   # Optional but recommended
```

### Running

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

The app will be available at `http://localhost:3000`

## Architecture (MVC)

```
github-activity-analyzer/
├── client/                     # React Frontend (Vite)
│   └── src/
│       ├── components/         # UI Components
│       │   ├── SearchBar.jsx
│       │   ├── ProfileCard.jsx
│       │   ├── TabNavigation.jsx
│       │   ├── OverviewPanel.jsx
│       │   ├── SecurityScanner.jsx
│       │   ├── LanguageChart.jsx
│       │   ├── CommitHeatmap.jsx
│       │   ├── ProductivityScore.jsx
│       │   ├── RepoInsights.jsx
│       │   ├── AISummary.jsx
│       │   └── LoadingSkeleton.jsx
│       ├── services/api.js     # API Service Layer
│       ├── App.jsx             # Main Application
│       └── index.css           # Design System
│
├── server/                     # Node.js Backend (MVC)
│   ├── config/db.js            # MongoDB Config
│   ├── models/                 # Mongoose Models (M)
│   │   ├── User.js
│   │   └── Analysis.js
│   ├── controllers/            # Controllers (C)
│   │   └── analysisController.js
│   ├── services/               # Business Logic
│   │   ├── githubService.js
│   │   └── analysisService.js
│   ├── routes/                 # Express Routes
│   │   └── analysisRoutes.js
│   ├── middleware/             # Middleware
│   │   └── errorHandler.js
│   ├── utils/helpers.js       # Utilities
│   └── server.js              # Entry Point
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analyze/:username` | Full analysis |
| GET | `/api/repos/:username` | Repository insights |
| GET | `/api/security/:username` | Security scan |
| GET | `/api/languages/:username` | Language breakdown |
| GET | `/api/commits/:username` | Commit frequency |
| GET | `/api/productivity/:username` | Productivity score |
| GET | `/api/summary/:username` | AI summary |

## License

MIT
