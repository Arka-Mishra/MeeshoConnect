import { useEffect, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import StoryBar from '../components/StoryBar.jsx';
import StoryViewer from '../components/StoryViewer.jsx';
import PostCard from '../components/PostCard.jsx';
import CreatePostModal from '../components/CreatePostModal.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [storyGroups, setStoryGroups] = useState([]);
  const [viewerIndex, setViewerIndex] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const storyInputRef = useRef();

  async function loadAll() {
    const [feed, stories] = await Promise.all([api.getFeed(user.id), api.getStories()]);
    setPosts(feed);
    setStoryGroups(stories);
    setLoading(false);
  }

  useEffect(() => { loadAll(); }, []);

  function handleAddStoryFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await api.addStory({ userId: user.id, image: reader.result, caption: 'My story' });
      loadAll();
    };
    reader.readAsDataURL(file);
  }

  const others = storyGroups.filter((g) => String(g.userId) !== String(user.id));

  return (
    <div className="min-h-screen bg-[#faf7fb]">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-3 py-3">
          <StoryBar groups={storyGroups} onOpenStory={(idx) => setViewerIndex(idx)} onAddStory={() => storyInputRef.current?.click()} />
          <input ref={storyInputRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={handleAddStoryFile} />
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3 text-left hover:border-gray-200 transition"
        >
          <img src={user.avatar} className="w-9 h-9 rounded-full object-cover" />
          <span className="flex-1 text-sm text-gray-400">Share something with MeeshoConnect…</span>
          <ImagePlus className="text-[#9F2089]" size={20} />
        </button>

        {loading ? (
          <p className="text-center text-sm text-gray-400 py-10">Loading feed…</p>
        ) : (
          <div className="space-y-5">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        )}
      </main>

      {viewerIndex !== null && (
        <StoryViewer groups={others} startGroupIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}

      {showCreate && (
        <CreatePostModal
          onClose={() => setShowCreate(false)}
          onCreated={(post) => { setPosts((prev) => [post, ...prev]); setShowCreate(false); }}
        />
      )}
    </div>
  );
}
