import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Hash, Trophy, MessageCircle, Heart } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Trending() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { api.trending(user.id).then(setData); }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#faf7fb]">
        <Navbar />
        <p className="text-center text-sm text-gray-400 py-16">Loading trending…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf7fb]">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-5 space-y-6">
        <div className="flex items-center gap-2">
          <Flame className="text-[#C13584]" size={20} />
          <h1 className="text-lg font-bold text-gray-900">Trending on MeeshoConnect</h1>
        </div>

        <Section title="Top posts" icon={Heart}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {data.topByLikes.map((p) => (
              <div key={p.id} onClick={() => navigate(`/profile/${p.user.id}`)} className="relative rounded-lg overflow-hidden cursor-pointer group">
                <img src={p.image} className="w-full h-32 object-cover" />
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[11px] px-2 py-1 flex items-center gap-1">
                  <Heart size={11} fill="currentColor" /> {p.likeCount}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Most commented" icon={MessageCircle}>
          <div className="space-y-2">
            {data.topByComments.map((p) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-2.5 flex items-center gap-3">
                <img src={p.image} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 truncate">{p.caption}</p>
                  <p className="text-xs text-gray-400">{p.user.name}</p>
                </div>
                <span className="text-xs text-[#9F2089] font-medium flex items-center gap-1"><MessageCircle size={12} />{p.commentCount}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Trending hashtags" icon={Hash}>
          <div className="flex flex-wrap gap-2">
            {data.trendingHashtags.map((h) => (
              <span key={h.tag} className="text-xs bg-white border border-gray-100 shadow-sm rounded-full px-3 py-1.5 text-[#9F2089]">
                {h.tag} <span className="text-gray-400">· {h.count}</span>
              </span>
            ))}
          </div>
        </Section>

        <Section title="Trending departments">
          <div className="space-y-2">
            {data.trendingDepartments.map((d) => (
              <div key={d.department} className="flex items-center gap-3">
                <span className="text-xs w-24 text-gray-600 shrink-0">{d.department}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#9F2089] to-[#C13584]" style={{ width: `${Math.min(100, d.likes * 6)}%` }} />
                </div>
                <span className="text-xs text-gray-400 w-8 text-right">{d.likes}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Employee leaderboard" icon={Trophy}>
          <div className="space-y-2">
            {data.leaderboard.map((u, i) => (
              <div key={u.id} onClick={() => navigate(`/profile/${u.id}`)} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-2.5 flex items-center gap-3 cursor-pointer hover:border-gray-200">
                <span className={`text-sm font-bold w-5 ${i < 3 ? 'text-[#9F2089]' : 'text-gray-300'}`}>{i + 1}</span>
                <img src={u.avatar} className="w-9 h-9 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.department} · {u.totalPosts} posts</p>
                </div>
                <span className="text-xs text-[#9F2089] font-medium flex items-center gap-1"><Heart size={11} fill="currentColor" />{u.totalLikes}</span>
              </div>
            ))}
          </div>
        </Section>
      </main>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-1">{title}</p>
      {children}
    </div>
  );
}
