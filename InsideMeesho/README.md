# MeeshoConnect

An internal social platform for Meesho employees — login, home feed, stories, posts, likes, comments, profiles, explore, and trending. Built with React (frontend, port 9080), Node.js/Express (backend, port 8090), and SQLite (better-sqlite3).

This is fully working code, already built and tested. What's left is running it on your laptop and deploying it through the hackathon tools (that step needs your machine's Docker + deploy token, which isn't available in this build environment).

## What's already done

- Login (simulated), Home Feed with stories bar, Instagram-style story viewer, Create Post with drag-and-drop image upload, Likes, Comments (add/delete own), Employee Profiles, Explore/Search, Trending dashboard (top posts, hashtags, departments, leaderboard).
- SQLite database with 12 sample employees, seeded posts, stories, likes, and comments so the app looks alive immediately.
- The backend automatically falls back to Node's built-in `node:sqlite` if `better-sqlite3`'s native binary can't be installed on a given machine — but on your laptop, a normal `npm install` should get you the real `better-sqlite3` (as required by the hackathon rules).

## Run it locally

**1. Backend**
```
cd backend
npm install
npm start
```
Runs on http://localhost:8090

**2. Frontend** (in a new terminal)
```
cd frontend
npm install
npm run dev
```
Runs on http://localhost:9080 — open this in your browser.

Sign in with any email (or "Continue as Guest"). The default sample identity is Arka Mishra (Operations).

## Deploying for judging

This part needs to happen on your laptop with Claude Code, Docker, and your hackathon deploy token — none of which are available in this build environment. Steps:

1. Install Claude Code if you haven't: `curl -fsSL https://claude.ai/install.sh | bash` (or the PowerShell equivalent on Windows).
2. In this project folder, install the hackathon plugin:
   ```
   /plugin marketplace add shatwik-pandey-meesho/hackathon-plugins
   /plugin install hackathon-skills@hackathon-plugins
   ```
3. Say to Claude Code: **"Deploy my app."** — this triggers `hackathon-deploy`, which packages the app, tests it, and asks for your Meesho email + deploy token (get the token from the support team).
4. Once the upload succeeds, go to `buildathon.ltl.sh` (or `buildathon.meesho.dev`), log in, click **Deploy Live**, and wait for your live URL.
5. Submit that live URL through the Google Form along with the problem statement and why it matters.

## Project structure

```
backend/
  server.js      — Express app + all API routes
  db.js          — SQLite connection + schema
  seed.js        — Sample data (employees, posts, stories, likes, comments)
frontend/
  src/
    pages/       — Login, Home, Profile, Explore, Trending
    components/  — Navbar, StoryBar, StoryViewer, PostCard, CommentSection, CreatePostModal
    context/     — Simulated auth state
    api.js       — Backend API client
```

## Notes for the submission form

- **Problem**: Meesho employees have no lightweight, fun internal space to share updates, celebrate wins, and discover what other teams are working on — Slack/email get buried, and there's no "social" layer to company culture.
- **Why it matters**: Distributed teams (Engineering, Product, Ops, Design, HR, Finance...) rarely see each other's work. A simple internal feed makes cross-team visibility and culture-building effortless, the way social media does for consumers.
