import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import CommentSection from './CommentSection.jsx';

export default function PostCard({ post }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [showComments, setShowComments] = useState(false);
  const [shared, setShared] = useState(false);

  async function toggleLike() {
    setLiked((v) => !v);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    try {
      const res = await api.toggleLike(post.id, user.id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    } catch {
      setLiked((v) => !v);
    }
  }

  function share() {
    setShared(true);
    setTimeout(() => setShared(false), 1500);
  }

  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        <img
          src={post.user.avatar}
          onClick={() => navigate(`/profile/${post.user.id}`)}
          className="w-10 h-10 rounded-full object-cover cursor-pointer"
        />
        <div className="flex-1 min-w-0">
          <p onClick={() => navigate(`/profile/${post.user.id}`)} className="text-sm font-semibold text-gray-900 cursor-pointer truncate">{post.user.name}</p>
          <p className="text-xs text-gray-400 truncate">{post.user.department} · {post.timeAgo}</p>
        </div>
      </div>

      {post.image && <img src={post.image} className="w-full max-h-[520px] object-cover" />}

      <div className="px-4 pt-3 pb-1">
        {post.caption && <p className="text-sm text-gray-800">{post.caption}</p>}
        {post.hashtags && <p className="text-xs text-[#9F2089] mt-1">{post.hashtags}</p>}
      </div>

      <div className="px-4 py-2 flex items-center gap-5 text-gray-500">
        <button onClick={toggleLike} className={`flex items-center gap-1.5 text-sm transition ${liked ? 'text-[#e0245e]' : 'hover:text-[#e0245e]'}`}>
          <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
          {likeCount}
        </button>
        <button onClick={() => setShowComments((s) => !s)} className="flex items-center gap-1.5 text-sm hover:text-[#9F2089] transition">
          <MessageCircle size={19} />
          {commentCount}
        </button>
        <button onClick={share} className="flex items-center gap-1.5 text-sm hover:text-[#9F2089] transition relative">
          <Share2 size={19} />
          {shared && <span className="absolute -top-6 left-0 text-[10px] bg-gray-900 text-white px-2 py-0.5 rounded">Link copied!</span>}
        </button>
      </div>

      {showComments && (
        <div className="px-4 pb-4">
          <CommentSection postId={post.id} onCountChange={(fn) => setCommentCount(fn)} />
        </div>
      )}
    </article>
  );
}
