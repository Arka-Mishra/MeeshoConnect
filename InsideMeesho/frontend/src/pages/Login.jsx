import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Lock, Mail } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('arka.mishra@meesho.com');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function handleSignIn(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await api.login({ email });
      setUser(user);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }

  async function handleGuest() {
    setLoading(true);
    try {
      const user = await api.login({ guest: true });
      setUser(user);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#fdf2fa] via-[#f8ecf7] to-[#f1e0f5] p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-[#9F2089]/10 border border-[#f0dcee] p-8 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#9F2089] to-[#C13584] flex items-center justify-center shadow-lg shadow-[#9F2089]/30 mb-4">
            <Sparkles className="text-white" size={30} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">MeeshoConnect</h1>
          <p className="text-sm text-gray-500 mt-1">Connect. Collaborate. Celebrate.</p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Email</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#9F2089] focus-within:ring-2 focus-within:ring-[#9F2089]/10 transition">
              <Mail size={16} className="text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@meesho.com"
                className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Password</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#9F2089] focus-within:ring-2 focus-within:ring-[#9F2089]/10 transition">
              <Lock size={16} className="text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-gray-500 cursor-pointer select-none">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded accent-[#9F2089]" />
              Remember me
            </label>
            <button type="button" className="text-[#9F2089] font-medium hover:underline">Forgot password?</button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9F2089] to-[#C13584] text-white font-semibold text-sm shadow-md shadow-[#9F2089]/30 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-400">or</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>

        <button
          onClick={handleGuest}
          disabled={loading}
          className="w-full py-2.5 rounded-xl border border-[#9F2089]/30 text-[#9F2089] font-semibold text-sm hover:bg-[#9F2089]/5 transition disabled:opacity-60"
        >
          Continue as Guest
        </button>

        <p className="text-center text-[11px] text-gray-400 mt-6">Demo mode — no real authentication. Any email signs you in as a sample employee.</p>
      </div>
    </div>
  );
}
