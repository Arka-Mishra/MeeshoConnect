import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function StoryBar({ groups, onOpenStory, onAddStory }) {
  const { user } = useAuth();
  const myGroup = groups.find((g) => String(g.userId) === String(user.id));
  const others = groups.filter((g) => String(g.userId) !== String(user.id));

  return (
    <div className="flex gap-4 overflow-x-auto no-scrollbar px-1 py-2">
      <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={onAddStory}>
        <div className="relative w-16 h-16 rounded-full ring-2 ring-gray-200 p-0.5">
          <img src={myGroup?.avatar || user.avatar} className="w-full h-full rounded-full object-cover" />
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#9F2089] border-2 border-white flex items-center justify-center">
            <Plus size={11} className="text-white" />
          </div>
        </div>
        <span className="text-[11px] text-gray-600 max-w-[64px] truncate">Your Story</span>
      </div>

      {others.map((g, idx) => (
        <div key={g.userId} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={() => onOpenStory(idx)}>
          <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#9F2089] via-[#C13584] to-[#f6a5d0]">
            <img src={g.avatar} className="w-full h-full rounded-full object-cover border-2 border-white" />
          </div>
          <span className="text-[11px] text-gray-600 max-w-[64px] truncate">{g.name.split(' ')[0]}</span>
        </div>
      ))}
    </div>
  );
}
