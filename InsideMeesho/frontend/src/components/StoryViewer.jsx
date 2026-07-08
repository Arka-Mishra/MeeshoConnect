import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const DURATION = 5000;

export default function StoryViewer({ groups, startGroupIndex, onClose }) {
  const [groupIndex, setGroupIndex] = useState(startGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef();
  const startRef = useRef(Date.now());

  const group = groups[groupIndex];
  const story = group?.stories[storyIndex];

  function goNext() {
    if (!group) return;
    if (storyIndex < group.stories.length - 1) {
      setStoryIndex((i) => i + 1);
    } else if (groupIndex < groups.length - 1) {
      setGroupIndex((g) => g + 1);
      setStoryIndex(0);
    } else {
      onClose();
    }
  }

  function goPrev() {
    if (storyIndex > 0) {
      setStoryIndex((i) => i - 1);
    } else if (groupIndex > 0) {
      const prevGroup = groups[groupIndex - 1];
      setGroupIndex((g) => g - 1);
      setStoryIndex(prevGroup.stories.length - 1);
    }
  }

  useEffect(() => {
    setProgress(0);
    startRef.current = Date.now();
    function tick() {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min(1, elapsed / DURATION);
      setProgress(pct);
      if (pct >= 1) {
        goNext();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIndex, storyIndex]);

  if (!story) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative w-full max-w-sm h-full sm:h-[90vh] sm:rounded-2xl overflow-hidden bg-gray-900">
        <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
          {group.stories.map((_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
              <div
                className="h-full bg-white"
                style={{ width: i < storyIndex ? '100%' : i === storyIndex ? `${progress * 100}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        <div className="absolute top-6 left-3 right-3 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <img src={group.avatar} className="w-8 h-8 rounded-full object-cover border border-white/50" />
            <div className="text-white text-xs">
              <p className="font-semibold leading-tight">{group.name}</p>
              <p className="text-white/70 leading-tight">{group.department} · {story.timeAgo}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/90 hover:text-white p-1">
            <X size={22} />
          </button>
        </div>

        <img src={story.image} className="w-full h-full object-cover" />

        {story.caption && (
          <div className="absolute bottom-6 left-3 right-3 text-white text-sm bg-black/30 backdrop-blur px-3 py-2 rounded-xl">
            {story.caption}
          </div>
        )}

        <button onClick={goPrev} className="absolute left-0 top-0 h-full w-1/3 z-10" aria-label="Previous story" />
        <button onClick={goNext} className="absolute right-0 top-0 h-full w-1/3 z-10" aria-label="Next story" />
      </div>
    </div>
  );
}
