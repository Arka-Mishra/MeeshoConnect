import { useEffect, useState } from 'react';
import { Trash2, Send } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function CommentSection({ postId, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getComments(postId).then((c) => { setComments(c); setLoading(false); });
  }, [postId]);

  async function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const c = await api.addComment(postId, user.id, text.trim());
    setComments((prev) => [...prev, c]);
    onCountChange?.((n) => n + 1);
    setText('');
  }

  async function remove(id) {
    await api.deleteComment(id, user.id);
    setComments((prev) => prev.filter((c) => c.id !== id));
    onCountChange?.((n) => Math.max(0, n - 1));
  }

  return (
    <div className="border-t border-gray-100 pt-3 mt-1">
      {loading ? (
        <p className="text-xs text-gray-400">Loading comments…</p>
      ) : (
        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 mb-3">
          {comments.length === 0 && <p className="text-xs text-gray-400">No comments yet. Be the first!</p>}
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2">
              <img src={c.user?.avatar} className="w-7 h-7 rounded-full object-cover shrink-0" />
              <div className="flex-1 bg-gray-50 rounded-2xl px-3 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-800">{c.user?.name}</span>
                  <span className="text-[10px] text-gray-400">{c.timeAgo}</span>
                </div>
                <p className="text-sm text-gray-700">{c.text}</p>
              </div>
              {String(c.user?.id) === String(user.id) && (
                <button onClick={() => remove(c.id)} className="text-gray-300 hover:text-red-500 mt-1.5 shrink-0">
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      <form onSubmit={submit} className="flex items-center gap-2">
        <img src={user.avatar} className="w-7 h-7 rounded-full object-cover" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment…"
          className="flex-1 text-sm bg-gray-100 rounded-full px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#9F2089]/20"
        />
        <button type="submit" className="text-[#9F2089] p-1.5 hover:bg-[#9F2089]/10 rounded-full">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
