import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { api } from '../api';

interface LoginPageProps {
  onLogin: () => void;
}

// Hardcoded admin credentials (client-side only)
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      setShakeKey(prev => prev + 1);
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.login({ email: username, password });
      if (response.token) {
        localStorage.setItem('assetflow_auth', 'true');
        localStorage.setItem('assetflow_auth_token', response.token);
        localStorage.setItem('assetflow_auth_time', new Date().toISOString());
        onLogin();
      } else {
        setError('Invalid response from server.');
        setShakeKey(prev => prev + 1);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please check your username and password.');
      setShakeKey(prev => prev + 1);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
      {/* Mesh Gradient Background — larger & more dramatic */}
      <div className="absolute top-[-20%] left-[-15%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-15%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-[40%] left-[50%] w-[30%] h-[30%] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Brand Header */}
        <div className="text-center mb-8 animate-slide-up animation-delay-100">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl text-white text-2xl font-bold shadow-xl shadow-indigo-500/30 border border-white/10 mb-5">
            AF
          </div>
          <h1 className="font-display font-bold text-3xl text-white tracking-tight">
            AssetFlow
          </h1>
          <p className="font-mono text-[11px] text-slate-400 uppercase tracking-[0.2em] mt-2">
            Enterprise IT Asset Management
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-slide-up animation-delay-200">
          {/* Card Header */}
          <div className="px-8 pt-7 pb-0">
            <div className="flex items-center gap-2.5 mb-1">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <h2 className="font-display font-semibold text-lg text-white">
                Administrator Login
              </h2>
            </div>
            <p className="text-xs text-slate-400 ml-[30px]">
              Sign in to access the IT asset management console.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {/* Error Message */}
            {error && (
              <div
                key={shakeKey}
                className="flex items-start gap-2.5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl animate-shake"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-300 font-medium leading-relaxed">{error}</p>
              </div>
            )}

            {/* Username Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-username" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  placeholder="Enter your username"
                  className="w-full pl-11 pr-4 py-3 text-sm bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-11 py-3 text-sm bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${
                isLoading
                  ? 'bg-indigo-700/60 text-indigo-200 cursor-wait'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
              }`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Hint */}
            <div className="pt-2 text-center">
              <p className="text-[10px] text-slate-500 font-mono">
                Default credentials: <span className="text-slate-400">admin</span> / <span className="text-slate-400">admin123</span>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 animate-slide-up animation-delay-300">
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
            AssetFlow v2.0 • Enterprise ITAM Platform
          </p>
        </div>
      </div>
    </div>
  );
}
