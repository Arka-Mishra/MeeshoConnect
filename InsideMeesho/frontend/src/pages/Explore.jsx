import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Hash, Users as UsersIcon } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { api } from '../api.js';

export default function Explore() {
  const [q, setQ] = useState('');
  const [data, setData] = useState({ users: [], departments: [], hashtags: [], posts: [], suggested: [], trendingPeople: [] });
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => { api.explore(q).then(setData); }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const isSearching = q.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#faf7fb]">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <div className="flex items-center gap-2 bg-white rounded-full border border-gray-100 shadow-sm px-4 py-2.5">
          <Search size={16} className="text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search employees, departments, hashtags…"
            className="flex-1 outline-none text-sm"
          />
        </div>

        {isSearching ? (
          <div className="space-y-5">
            {data.users.length > 0 && (
              <Section title="People">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {data.users.map((u) => <PersonCard key={u.id} u={u} onClick={() => navigate(`/profile/${u.id}`)} />)}
                </div>
              </Section>
            )}
            {data.departments.length > 0 && (
              <Section title="Departments">
                <div className="flex flex-wrap gap-2">
                  {data.departments.map((d) => <span key={d} className="text-xs bg-white border border-gray-100 shadow-sm rounded-full px-3 py-1.5 text-gray-700">{d}</span>)}
                </div>
              </Section>
            )}
            {data.hashtags.length > 0 && (
              <Section title="Hashtags">
                <div className="flex flex-wrap gap-2">
                  {data.hashtags.map((h) => <span key={h} className="text-xs bg-white border border-gray-100 shadow-sm rounded-full px-3 py-1.5 text-[#9F2089] flex items-center gap-1"><Hash size={11} />{h.replace('#', '')}</span>)}
                </div>
              </Section>
            )}
            {data.posts.length > 0 && (
              <Section title="Posts">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {data.posts.map((p) => <img key={p.id} src={p.image} className="w-full h-32 object-cover rounded-lg" />)}
                </div>
              </Section>
            )}
            {!data.users.length && !data.departments.length && !data.hashtags.length && !data.posts.length && (
              <p className="text-sm text-gray-400 text-center py-10">No matches for "{q}"</p>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <Section title="Suggested for you" icon={UsersIcon}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {data.suggested.map((u) => <PersonCard key={u.id} u={u} onClick={() => navigate(`/profile/${u.id}`)} />)}
              </div>
            </Section>
            <Section title="Trending people">
              <div className="space-y-2">
                {data.trendingPeople.map((u, i) => (
                  <div key={u.id} onClick={() => navigate(`/profile/${u.id}`)} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-2.5 flex items-center gap-3 cursor-pointer hover:border-gray-200">
                    <span className="text-sm font-bold text-gray-300 w-5">{i + 1}</span>
                    <img src={u.avatar} className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.department}</p>
                    </div>
                    <span className="text-xs text-[#9F2089] font-medium">{u.likes} likes</span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}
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

function PersonCard({ u, onClick }) {
  return (
    <div onClick={onClick} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex flex-col items-center text-center cursor-pointer hover:border-gray-200">
      <img src={u.avatar} className="w-14 h-14 rounded-full object-cover mb-2" />
      <p className="text-sm font-semibold text-gray-800 truncate w-full">{u.name}</p>
      <p className="text-[11px] text-gray-400 truncate w-full">{u.department}</p>
    </div>
  );
}
