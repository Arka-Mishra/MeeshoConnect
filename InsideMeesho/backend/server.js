const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('./seed'); // ensures db is created + seeded before routes load
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 8090;

app.use(cors());
app.use(express.json({ limit: '15mb' })); // generous limit for base64 image uploads

// ---------- helpers ----------
function userPublic(u) {
  if (!u) return null;
  return { id: u.id, name: u.name, email: u.email, department: u.department, title: u.title, avatar: u.avatar, cover: u.cover, bio: u.bio };
}

function timeAgo(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function hydratePost(p, viewerId) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(p.user_id);
  const likeCount = db.prepare('SELECT COUNT(*) c FROM likes WHERE post_id = ?').get(p.id).c;
  const commentCount = db.prepare('SELECT COUNT(*) c FROM comments WHERE post_id = ?').get(p.id).c;
  const likedByMe = viewerId ? !!db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?').get(p.id, viewerId) : false;
  return {
    id: p.id,
    caption: p.caption,
    hashtags: p.hashtags,
    department: p.department,
    image: p.image,
    createdAt: p.created_at,
    timeAgo: timeAgo(p.created_at),
    likeCount,
    commentCount,
    likedByMe,
    user: userPublic(user),
  };
}

// ---------- auth (simulated) ----------
app.post('/api/login', (req, res) => {
  const { email, guest } = req.body || {};
  if (guest) {
    return res.json({ id: 'guest', name: 'Guest User', department: 'Visitor', title: 'Demo Visitor', avatar: 'https://i.pravatar.cc/150?img=68', cover: null, bio: 'Just browsing MeeshoConnect.', isGuest: true });
  }
  let user = email ? db.prepare('SELECT * FROM users WHERE email = ?').get(email) : null;
  if (!user) user = db.prepare('SELECT * FROM users WHERE name = ?').get('Arka Mishra');
  res.json({ ...userPublic(user), isGuest: false });
});

// ---------- users ----------
app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT id, name, department, title, avatar FROM users ORDER BY name').all();
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const posts = db.prepare('SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC').all(user.id)
    .map(p => hydratePost(p, req.query.viewerId));
  const stories = db.prepare('SELECT * FROM stories WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
  const followers = db.prepare('SELECT COUNT(*) c FROM follows WHERE following_id = ?').get(user.id).c;
  const following = db.prepare('SELECT COUNT(*) c FROM follows WHERE follower_id = ?').get(user.id).c;
  const totalLikes = db.prepare(`SELECT COUNT(*) c FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ?`).get(user.id).c;
  res.json({
    ...userPublic(user),
    stats: { posts: posts.length, followers, following, totalLikes, stories: stories.length },
    posts,
    stories,
  });
});

// ---------- posts / feed ----------
app.get('/api/posts', (req, res) => {
  const viewerId = req.query.viewerId;
  const posts = db.prepare('SELECT * FROM posts ORDER BY created_at DESC').all().map(p => hydratePost(p, viewerId));
  res.json(posts);
});

app.post('/api/posts', (req, res) => {
  const { userId, caption, hashtags, department, image } = req.body || {};
  if (!userId || !image) return res.status(400).json({ error: 'userId and image are required' });
  const now = new Date().toISOString();
  const info = db.prepare('INSERT INTO posts (user_id, image, caption, hashtags, department, created_at) VALUES (?,?,?,?,?,?)')
    .run(userId, image, caption || '', hashtags || '', department || '', now);
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(hydratePost(post, userId));
});

app.post('/api/posts/:id/like', (req, res) => {
  const { userId } = req.body || {};
  const postId = req.params.id;
  if (!userId) return res.status(400).json({ error: 'userId is required' });
  const existing = db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?').get(postId, userId);
  if (existing) {
    db.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(postId, userId);
  } else {
    db.prepare('INSERT INTO likes (post_id, user_id, created_at) VALUES (?,?,?)').run(postId, userId, new Date().toISOString());
  }
  const likeCount = db.prepare('SELECT COUNT(*) c FROM likes WHERE post_id = ?').get(postId).c;
  res.json({ liked: !existing, likeCount });
});

// ---------- comments ----------
app.get('/api/posts/:id/comments', (req, res) => {
  const rows = db.prepare('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC').all(req.params.id);
  const withUser = rows.map(c => ({
    id: c.id,
    text: c.text,
    createdAt: c.created_at,
    timeAgo: timeAgo(c.created_at),
    parentId: c.parent_id,
    user: userPublic(db.prepare('SELECT * FROM users WHERE id = ?').get(c.user_id)),
  }));
  res.json(withUser);
});

app.post('/api/posts/:id/comments', (req, res) => {
  const { userId, text, parentId } = req.body || {};
  if (!userId || !text) return res.status(400).json({ error: 'userId and text are required' });
  const now = new Date().toISOString();
  const info = db.prepare('INSERT INTO comments (post_id, user_id, parent_id, text, created_at) VALUES (?,?,?,?,?)')
    .run(req.params.id, userId, parentId || null, text, now);
  const c = db.prepare('SELECT * FROM comments WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({
    id: c.id, text: c.text, createdAt: c.created_at, timeAgo: timeAgo(c.created_at), parentId: c.parent_id,
    user: userPublic(db.prepare('SELECT * FROM users WHERE id = ?').get(userId)),
  });
});

app.delete('/api/comments/:id', (req, res) => {
  const { userId } = req.body || {};
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (String(comment.user_id) !== String(userId)) return res.status(403).json({ error: 'You can only delete your own comments' });
  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ---------- stories ----------
app.get('/api/stories', (req, res) => {
  const rows = db.prepare(`
    SELECT s.*, u.name as user_name, u.avatar as user_avatar, u.department as user_department
    FROM stories s JOIN users u ON u.id = s.user_id
    ORDER BY s.created_at DESC
  `).all();
  const grouped = {};
  rows.forEach(r => {
    if (!grouped[r.user_id]) {
      grouped[r.user_id] = { userId: r.user_id, name: r.user_name, avatar: r.user_avatar, department: r.user_department, stories: [] };
    }
    grouped[r.user_id].stories.push({ id: r.id, image: r.image, caption: r.caption, createdAt: r.created_at, timeAgo: timeAgo(r.created_at) });
  });
  res.json(Object.values(grouped));
});

app.post('/api/stories', (req, res) => {
  const { userId, image, caption } = req.body || {};
  if (!userId || !image) return res.status(400).json({ error: 'userId and image are required' });
  const now = new Date().toISOString();
  const info = db.prepare('INSERT INTO stories (user_id, image, caption, created_at) VALUES (?,?,?,?)').run(userId, image, caption || '', now);
  res.status(201).json({ id: info.lastInsertRowid, userId, image, caption, createdAt: now });
});

// ---------- explore ----------
app.get('/api/explore', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const allUsers = db.prepare('SELECT id, name, department, title, avatar FROM users').all();
  const allPosts = db.prepare('SELECT * FROM posts').all();

  if (!q) {
    const suggested = allUsers.sort(() => 0.5 - Math.random()).slice(0, 6);
    const trendingPeople = allUsers
      .map(u => ({ ...u, likes: db.prepare(`SELECT COUNT(*) c FROM likes l JOIN posts p ON p.id=l.post_id WHERE p.user_id=?`).get(u.id).c }))
      .sort((a, b) => b.likes - a.likes).slice(0, 6);
    return res.json({ users: [], departments: [], hashtags: [], posts: [], suggested, trendingPeople });
  }

  const users = allUsers.filter(u => u.name.toLowerCase().includes(q) || u.department.toLowerCase().includes(q));
  const departments = [...new Set(allUsers.map(u => u.department))].filter(d => d.toLowerCase().includes(q));
  const hashtagSet = new Set();
  allPosts.forEach(p => (p.hashtags || '').split(/\s+/).forEach(h => { if (h.toLowerCase().includes(q) && h.startsWith('#')) hashtagSet.add(h); }));
  const posts = allPosts.filter(p => (p.caption || '').toLowerCase().includes(q) || (p.hashtags || '').toLowerCase().includes(q))
    .map(p => hydratePost(p, req.query.viewerId));

  res.json({ users, departments, hashtags: [...hashtagSet], posts, suggested: [], trendingPeople: [] });
});

// ---------- trending ----------
app.get('/api/trending', (req, res) => {
  const posts = db.prepare('SELECT * FROM posts').all().map(p => hydratePost(p, req.query.viewerId));
  const topByLikes = [...posts].sort((a, b) => b.likeCount - a.likeCount).slice(0, 6);
  const topByComments = [...posts].sort((a, b) => b.commentCount - a.commentCount).slice(0, 6);

  const hashtagCount = {};
  posts.forEach(p => (p.hashtags || '').split(/\s+/).forEach(h => { if (h.startsWith('#')) hashtagCount[h] = (hashtagCount[h] || 0) + 1; }));
  const trendingHashtags = Object.entries(hashtagCount).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tag, count]) => ({ tag, count }));

  const deptCount = {};
  posts.forEach(p => { if (p.department) deptCount[p.department] = (deptCount[p.department] || 0) + p.likeCount; });
  const trendingDepartments = Object.entries(deptCount).sort((a, b) => b[1] - a[1]).map(([department, likes]) => ({ department, likes }));

  const users = db.prepare('SELECT id, name, department, avatar FROM users').all();
  const leaderboard = users.map(u => {
    const totalLikes = db.prepare(`SELECT COUNT(*) c FROM likes l JOIN posts p ON p.id=l.post_id WHERE p.user_id=?`).get(u.id).c;
    const totalPosts = db.prepare('SELECT COUNT(*) c FROM posts WHERE user_id=?').get(u.id).c;
    return { ...u, totalLikes, totalPosts };
  }).sort((a, b) => b.totalLikes - a.totalLikes).slice(0, 8);

  res.json({ topByLikes, topByComments, trendingHashtags, trendingDepartments, leaderboard });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

// ---------- serve the built frontend (for single-service deployment) ----------
// When deployed to a host like Render/Railway, the build step runs
// `npm run build` in /frontend first, producing /frontend/dist. If that
// folder exists, this Express server also serves it, so the whole app lives
// behind one URL and one port. In local dev (Vite on :9080) this block does
// nothing because dist/ doesn't exist yet.
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
  console.log('[server] serving built frontend from', frontendDist);
}

app.listen(PORT, () => {
  console.log(`MeeshoConnect backend running on http://localhost:${PORT}`);
});
