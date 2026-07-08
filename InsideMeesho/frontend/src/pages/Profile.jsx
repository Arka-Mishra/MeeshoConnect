import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Briefcase, Grid3x3, Users, Heart, Camera } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import PostCard from '../components/PostCard.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    setProfile(null);
    api.getUser(id, me.id).then(setProfile);
  }, [id]);

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#faf7fb]">
        <Navbar />
        <p className="text-center text-sm text-gray-400 py-16">Loading profile…</p>
      </div>
    );
  }

  const stats = [
    { label: 'Posts', value: profile.stats.posts, icon: Grid3x3 },
    { label: 'Followers', value: profile.stats.followers, icon: Users },
    { label: 'Following', value: profile.stats.following, icon: Users },
    { label: 'Likes received', value: profile.stats.totalLikes, icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-[#faf7fb]">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="h-32 sm:h-40 bg-gray-200 relative">
            {profile.cover && <img src={profile.cover} className="w-full h-full object-cover" />}
          </div>
          <div className="px-5 pb-5">
            <div className="flex items-end -mt-10 mb-3">
              <img src={profile.avatar} className="w-20 h-20 rounded-full object-cover border-4 border-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">{profile.name}</h1>
            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
              <Briefcase size={13} /> {profile.title} · {profile.department}
            </p>
            {profile.bio && <p className="text-sm text-gray-700 mt-3">{profile.bio}</p>}

            <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-gray-100">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-base font-bold text-gray-900">{s.value}</p>
                  <p className="text-[11px] text-gray-400">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {profile.stories?.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs font-semibold text-gray-500 mb-3 flex items-center gap-1.5"><Camera size={13} /> Recent stories</p>
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {profile.stories.map((s) => (
                <img key={s.id} src={s.image} className="w-20 h-28 object-cover rounded-lg shrink-0" />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-1">Recent posts</p>
          {profile.posts.length === 0 && <p className="text-sm text-gray-400">No posts yet.</p>}
          {profile.posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      </main>
    </div>
  );
}
