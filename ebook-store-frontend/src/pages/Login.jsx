// src/pages/Login.jsx
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/auth/authSlice';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();
  const { status, error } = useSelector(s=>s.auth);

  const onSubmit = async (e)=>{
    e.preventDefault();
    try{
      await dispatch(login({ email, password })).unwrap();
      const to = loc.state?.from?.pathname || '/';
      nav(to, { replace: true });
    }catch{}
  };

  const loading = status === 'loading';

  return (
    <div className="relative min-h-screen pt-16 md:pt-20 flex items-center justify-center overflow-hidden">
      {/* Light neutral gradient (full viewport) */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100" />

      {/* Subtle blobs */}
      <div className="fixed -top-0 -left-4 h-[900px] w-[900px] rounded-full bg-slate-200 blur-3xl opacity-70" />
      <div className="fixed -bottom-0 -right-4 h-[900px] w-[900px] rounded-full bg-zinc-200 blur-3xl" />

      {/* Low-contrast grid */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          opacity: 0.08,
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      />

      {/* Whisper-thin diagonal shimmer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.12 }}
        transition={{ delay: .4, duration: .8 }}
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(0,0,0,.035) 0 2px, transparent 2px 10px)',
        }}
      />

      {/* Glass card */}
      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        className="relative w-[92%] sm:w-[520px] max-w-xl"
      >
        {/* glass rim (more transparent) */}
        <div className="rounded-3xl p-[1px] bg-white/20 ring-1 ring-white/40 backdrop-blur-xl">
          {/* inner glass panel (more transparent + stronger blur) */}
          <div className="relative rounded-3xl bg-white/10 backdrop-blur-2xl ring-1 ring-white/40 shadow-[0_20px_60px_rgba(0,0,0,0.10)]">
            {/* soft top glare */}
            <div className="pointer-events-none absolute inset-0 rounded-3xl"
                 style={{
                   WebkitMaskImage:
                     'radial-gradient(110% 60% at 50% -20%, black 30%, transparent 60%)',
                   maskImage:
                     'radial-gradient(110% 60% at 50% -20%, black 30%, transparent 60%)',
                   background:
                     'linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0))'
                 }} />
            <div className="px-6 py-8 sm:px-8 sm:py-10 text-gray-900">
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: .9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: .1, type: 'spring', stiffness: 260, damping: 18 }}
                  className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-white/60 shadow-md ring-1 ring-white/60 flex items-center justify-center backdrop-blur"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" className="text-indigo-600">
                    <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 1.91-8 4.27V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.73C20 15.91 16.33 14 12 14Z" fill="currentColor"/>
                  </svg>
                </motion.div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Welcome back</h1>
                <p className="mt-1 text-gray-700">Sign in to continue reading.</p>
              </div>

              <form className="space-y-4" onSubmit={onSubmit}>
                <div>
                  <label className="block text-sm text-gray-800 mb-1.5">Email</label>
                  <input
                    className="w-full rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    style={{
                      background:'rgba(255,255,255,.35)',
                      border:'1px solid rgba(255,255,255,.55)',
                      padding:'10px 12px',
                      boxShadow:'inset 0 1px 0 rgba(255,255,255,.5)'
                    }}
                    placeholder="you@example.com"
                    value={email}
                    onChange={e=>setEmail(e.target.value)}
                    type="email"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-800 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      className="w-full rounded-xl text-gray-900 placeholder-gray-500 pr-24 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      style={{
                        background:'rgba(255,255,255,.35)',
                        border:'1px solid rgba(255,255,255,.55)',
                        padding:'10px 12px',
                        boxShadow:'inset 0 1px 0 rgba(255,255,255,.5)'
                      }}
                      placeholder="••••••••"
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e=>setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={()=>setShowPw(s=>!s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs transition"
                      style={{
                        background:'rgba(255,255,255,.45)',
                        color:'rgba(17,24,39,.85)',
                        border:'1px solid rgba(255,255,255,.75)',
                        boxShadow:'0 2px 10px rgba(0,0,0,.06)'
                      }}
                    >
                      {showPw ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    className="rounded-xl px-3 py-2 text-sm"
                    style={{
                      background:'rgba(254,226,226,.8)',
                      border:'1px solid rgba(254,202,202,.9)',
                      color:'#7f1d1d'
                    }}
                  >
                    {error}
                  </div>
                )}

                <button
                  className="w-full rounded-xl font-semibold text-white transition"
                  disabled={loading}
                  type="submit"
                  style={{
                    background:'linear-gradient(135deg, rgba(79,70,229,.95), rgba(99,102,241,.95))',
                    padding:'10px 14px',
                    boxShadow:'0 16px 40px rgba(79,70,229,.25)'
                  }}
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="white" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"/>
                      </svg>
                      Signing in…
                    </span>
                  ) : 'Sign in'}
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between text-sm text-gray-800">
                <span className="opacity-80">No account?</span>
                <Link
                  to="/register"
                  className="rounded-lg px-3 py-1.5 transition"
                  style={{
                    background:'rgba(255,255,255,.45)',
                    border:'1px solid rgba(255,255,255,.75)',
                    color:'rgba(17,24,39,.9)',
                    boxShadow:'0 8px 20px rgba(0,0,0,.06)'
                  }}
                >
                  Create one
                </Link>
              </div>

              <p className="mt-4 text-center text-xs text-gray-700">
                By signing in you agree to our Terms &amp; Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
