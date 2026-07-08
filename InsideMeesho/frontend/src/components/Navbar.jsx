import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Search, Bell, LogOut, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#9F2089] to-[#C13584] flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 hidden sm:block">MeeshoConnect</span>
        </Link>

        <button
          onClick={() => navigate('/explore')}
          className="flex-1 max-w-sm flex items-center gap-2 bg-gray-100 rounded-full px-4 py-1.5 text-sm text-gray-400 hover:bg-gray-200/70 transition"
        >
          <Search size={15} />
          <span>Search people, teams, hashtags…</span>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <button onClick={() => navigate('/trending')} title="Trending" className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
            <TrendingUp size={19} />
          </button>
          <button title="Notifications" className="p-2 rounded-full hover:bg-gray-100 text-gray-600 relative">
            <Bell size={19} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C13584]" />
          </button>
          <div className="relative">
            <button onClick={() => setShowMenu((s) => !s)} className="block">
              <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-[#9F2089]/20" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 text-sm">
                <button onClick={() => { setShowMenu(false); navigate(`/profile/${user.id}`); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-700">
                  My profile
                </button>
                <button onClick={() => { logout(); navigate('/login'); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500 flex items-center gap-2">
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
