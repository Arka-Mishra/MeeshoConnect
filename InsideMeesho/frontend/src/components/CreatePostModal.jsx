import { useCallback, useRef, useState } from 'react';
import { X, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const DEPARTMENTS = ['Engineering', 'Product', 'Operations', 'HR', 'Design', 'Finance', 'Marketing'];

export default function CreatePostModal({ onClose, onCreated }) {
  const { user } = useAuth();
  const [image, setImage] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [department, setDepartment] = useState(user.department || DEPARTMENTS[0]);
  const [progress, setProgress] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const inputRef = useRef();

  const readFile = useCallback((file) => {
    if (!file || !/^image\/(png|jpeg|jpg)$/.test(file.type)) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }, []);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    readFile(e.dataTransfer.files?.[0]);
  }

  async function publish() {
    if (!image) return;
    setPublishing(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + 10));
    }, 100);
    try {
      const post = await api.createPost({
        userId: user.id,
        caption,
        hashtags: hashtags.split(/[\s,]+/).filter(Boolean).map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' '),
        department,
        image,
      });
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => onCreated(post), 300);
    } catch (err) {
      clearInterval(interval);
      setPublishing(false);
      alert('Could not publish post: ' + err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Create Post</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
          {!image ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl h-48 cursor-pointer transition ${dragging ? 'border-[#9F2089] bg-[#9F2089]/5' : 'border-gray-200 hover:border-gray-300'}`}
            >
              <UploadCloud className="text-gray-400" size={32} />
              <p className="text-sm text-gray-500">Drag & drop a JPEG or PNG, or click to browse</p>
              <input ref={inputRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
            </div>
          ) : (
            <div className="relative">
              <img src={image} className="w-full max-h-64 object-cover rounded-xl" />
              <button onClick={() => setImage(null)} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1">
                <X size={14} />
              </button>
            </div>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption…"
            rows={3}
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#9F2089]/20 resize-none"
          />

          <input
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            placeholder="Add hashtags, e.g. launch teamwork"
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#9F2089]/20"
          />

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Tag your department</label>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDepartment(d)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition ${department === d ? 'bg-[#9F2089] text-white border-[#9F2089]' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {publishing && (
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#9F2089] to-[#C13584] transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}

          <button
            onClick={publish}
            disabled={!image || publishing}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9F2089] to-[#C13584] text-white font-semibold text-sm shadow-md shadow-[#9F2089]/30 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <ImageIcon size={16} />
            {publishing ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  );
}
