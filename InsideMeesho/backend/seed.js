// seed.js — populates sample employees, posts, stories, likes, comments, follows.
const db = require('./db');

const already = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
if (already > 0) {
  console.log('[seed] data already present, skipping seed.');
  module.exports = db;
  return;
}

console.log('[seed] seeding sample data...');

const avatar = (seed) => `https://i.pravatar.cc/150?img=${seed}`;
const cover = (seed) => `https://picsum.photos/seed/cover${seed}/900/300`;
const postImg = (seed) => `https://picsum.photos/seed/post${seed}/700/500`;
const storyImg = (seed) => `https://picsum.photos/seed/story${seed}/500/900`;

const employees = [
  { name: 'Arka Mishra', email: 'arka.mishra@meesho.com', department: 'Operations', title: 'Program Manager', avatar: avatar(11), cover: cover(1), bio: 'Making supply chain magic happen, one shipment at a time. Coffee > sleep.' },
  { name: 'Priya Nair', email: 'priya.nair@meesho.com', department: 'Engineering', title: 'SDE II, Checkout', avatar: avatar(5), cover: cover(2), bio: 'Building checkout so smooth you\'ll forget to add more to cart.' },
  { name: 'Rohan Verma', email: 'rohan.verma@meesho.com', department: 'Product', title: 'Senior PM, Seller Experience', avatar: avatar(12), cover: cover(3), bio: 'Obsessed with seller delight. Ex-founder, forever builder.' },
  { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@meesho.com', department: 'Design', title: 'Lead Product Designer', avatar: avatar(9), cover: cover(4), bio: 'Pixels, prototypes, and way too many Figma tabs open.' },
  { name: 'Aditya Rao', email: 'aditya.rao@meesho.com', department: 'Finance', title: 'FP&A Analyst', avatar: avatar(13), cover: cover(5), bio: 'Spreadsheets are my love language. Also, biryani.' },
  { name: 'Kavya Reddy', email: 'kavya.reddy@meesho.com', department: 'HR', title: 'People Partner', avatar: avatar(20), cover: cover(6), bio: 'Culture builder. Meme curator. Ask me about our next town hall!' },
  { name: 'Vikram Singh', email: 'vikram.singh@meesho.com', department: 'Engineering', title: 'Staff Engineer, Platform', avatar: avatar(14), cover: cover(7), bio: 'Scaling systems and mentoring humans. 10x on good days.' },
  { name: 'Ishita Sharma', email: 'ishita.sharma@meesho.com', department: 'Marketing', title: 'Brand Manager', avatar: avatar(24), cover: cover(8), bio: 'Telling Meesho\'s story, one campaign at a time.' },
  { name: 'Karan Malhotra', email: 'karan.malhotra@meesho.com', department: 'Operations', title: 'Category Lead, Fashion', avatar: avatar(15), cover: cover(9), bio: 'Fashion nerd turned ops nerd. Still nerdy either way.' },
  { name: 'Ananya Iyer', email: 'ananya.iyer@meesho.com', department: 'Product', title: 'APM, Growth', avatar: avatar(29), cover: cover(10), bio: 'Chasing north star metrics and good chai.' },
  { name: 'Farhan Ahmed', email: 'farhan.ahmed@meesho.com', department: 'Engineering', title: 'SDE III, Infra', avatar: avatar(33), cover: cover(11), bio: 'Keeping the lights on at 3am so you don\'t have to know it.' },
  { name: 'Meera Pillai', email: 'meera.pillai@meesho.com', department: 'Design', title: 'Motion Designer', avatar: avatar(45), cover: cover(12), bio: 'If it doesn\'t move, I\'m not interested.' },
];

const insertUser = db.prepare(`INSERT INTO users (name, email, department, title, avatar, cover, bio) VALUES (?,?,?,?,?,?,?)`);
const userIds = employees.map(e => insertUser.run(e.name, e.email, e.department, e.title, e.avatar, e.cover, e.bio).lastInsertRowid);

const daysAgo = (n, h = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(d.getHours() - h);
  return d.toISOString();
};

const posts = [
  { u: 1, caption: 'Shipped 2M orders this week without a single escalation. Proud of this team! 🚀', hashtags: '#ops #milestone #teamwork', dept: 'Operations', img: postImg(1), t: daysAgo(0, 2) },
  { u: 2, caption: 'Refactored our checkout service — p99 latency down from 800ms to 210ms. Small wins add up.', hashtags: '#engineering #perf #checkout', dept: 'Engineering', img: postImg(2), t: daysAgo(0, 5) },
  { u: 3, caption: 'Just wrapped seller interviews in Surat. The hustle in Tier-2 India is unreal. Building for them, with them.', hashtags: '#product #sellers #onground', dept: 'Product', img: postImg(3), t: daysAgo(1, 1) },
  { u: 4, caption: 'New design system components are live! Consistent, accessible, and finally dark-mode ready.', hashtags: '#design #designsystem', dept: 'Design', img: postImg(4), t: daysAgo(1, 6) },
  { u: 6, caption: 'Hackathon energy is UNMATCHED today. So many wild ideas floating around the office 🔥', hashtags: '#hackathon #buildathon #culture', dept: 'HR', img: postImg(5), t: daysAgo(0, 1) },
  { u: 7, caption: 'Migrated our order service to the new platform with zero downtime. Team pulled an all-nighter and nailed it.', hashtags: '#engineering #infra #proud', dept: 'Engineering', img: postImg(6), t: daysAgo(2, 3) },
  { u: 8, caption: 'Our new festive campaign just crossed 10M views in 48 hours. Diwali season is going to be huge.', hashtags: '#marketing #festive #growth', dept: 'Marketing', img: postImg(7), t: daysAgo(2, 8) },
  { u: 9, caption: 'Onboarded 5,000 new fashion sellers this month. Tier-3 India is where the growth story lives.', hashtags: '#operations #sellers #growth', dept: 'Operations', img: postImg(8), t: daysAgo(3, 2) },
  { u: 10, caption: 'A/B test on the new homepage carousel showed +14% CTR. Sometimes the small tweaks win big.', hashtags: '#product #growth #experiments', dept: 'Product', img: postImg(9), t: daysAgo(3, 10) },
  { u: 11, caption: 'Zero P0 incidents for 90 days straight. Boring infra is good infra. 🙌', hashtags: '#infra #reliability #engineering', dept: 'Engineering', img: postImg(10), t: daysAgo(4, 4) },
  { u: 5, caption: 'Closed the books 2 days early this quarter thanks to our new automation. Never doing manual reconciliation again.', hashtags: '#finance #automation', dept: 'Finance', img: postImg(11), t: daysAgo(5, 1) },
  { u: 12, caption: 'New onboarding motion video is done — 40 hours of after effects, worth every frame.', hashtags: '#design #motion #onboarding', dept: 'Design', img: postImg(12), t: daysAgo(5, 9) },
];

const insertPost = db.prepare(`INSERT INTO posts (user_id, image, caption, hashtags, department, created_at) VALUES (?,?,?,?,?,?)`);
const postIds = posts.map(p => insertPost.run(userIds[p.u - 1], p.img, p.caption, p.hashtags, p.dept, p.t).lastInsertRowid);

// Likes: pseudo-random but deterministic
const insertLike = db.prepare(`INSERT OR IGNORE INTO likes (post_id, user_id, created_at) VALUES (?,?,?)`);
postIds.forEach((postId, pi) => {
  userIds.forEach((userId, ui) => {
    if ((pi * 7 + ui * 3) % 4 !== 0) { // ~75% chance of a like, deterministic
      insertLike.run(postId, userId, daysAgo(0, (pi + ui) % 20));
    }
  });
});

// Comments
const insertComment = db.prepare(`INSERT INTO comments (post_id, user_id, text, created_at) VALUES (?,?,?,?)`);
const commentBank = [
  'This is huge, congrats team! 🎉', 'Amazing work as always 👏', 'Love to see this!',
  'How did you pull this off so fast?', 'Take a bow 🙌', 'This deserves way more likes.',
  'Inspiring stuff, thank you for sharing.', 'Following this space closely, great progress!',
  'Can we get a deep-dive session on this?', 'Team effort shows 💯',
];
postIds.forEach((postId, pi) => {
  const numComments = 1 + (pi % 4);
  for (let c = 0; c < numComments; c++) {
    const commenter = userIds[(pi + c * 2 + 1) % userIds.length];
    insertComment.run(postId, commenter, commentBank[(pi + c) % commentBank.length], daysAgo(0, (pi + c) % 15));
  }
});

// Stories — mix of themes across employees, ~15 total
const storyThemes = [
  { cap: 'Project launch day! 🚀', dept: 'Engineering' },
  { cap: 'Buildathon vibes at HQ 🛠️', dept: 'Operations' },
  { cap: 'Office game night 🎮', dept: 'HR' },
  { cap: 'Team outing to Coorg 🌄', dept: 'Product' },
  { cap: 'Celebrating a well-deserved promotion! 🎊', dept: 'Design' },
  { cap: 'Diwali decorations are up at office 🪔', dept: 'Marketing' },
  { cap: 'Product launch countdown ⏳', dept: 'Product' },
  { cap: 'Cutting the cake for our 100M sellers milestone 🎂', dept: 'Operations' },
  { cap: 'New hire welcome breakfast 🥐', dept: 'HR' },
  { cap: 'Whiteboard architecture jam session ✍️', dept: 'Engineering' },
  { cap: 'Birthday celebration in the finance pod 🎈', dept: 'Finance' },
  { cap: 'Design crit Friday, always chaotic, always fun 🎨', dept: 'Design' },
  { cap: 'Town hall Q&A getting spicy today 🎤', dept: 'HR' },
  { cap: 'Shipping day energy ⚡', dept: 'Engineering' },
  { cap: 'Achievement unlocked: quarter closed early 🏆', dept: 'Finance' },
];
const insertStory = db.prepare(`INSERT INTO stories (user_id, image, caption, created_at) VALUES (?,?,?,?)`);
storyThemes.forEach((s, i) => {
  const userId = userIds[i % userIds.length];
  insertStory.run(userId, storyImg(i + 1), s.cap, daysAgo(0, i % 20));
});

// Follows — everyone follows a handful of others, deterministic
const insertFollow = db.prepare(`INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?,?)`);
userIds.forEach((uid, i) => {
  for (let k = 1; k <= 5; k++) {
    const targetIdx = (i + k) % userIds.length;
    if (targetIdx !== i) insertFollow.run(uid, userIds[targetIdx]);
  }
});

console.log(`[seed] done: ${userIds.length} users, ${postIds.length} posts, ${storyThemes.length} stories.`);
module.exports = db;
