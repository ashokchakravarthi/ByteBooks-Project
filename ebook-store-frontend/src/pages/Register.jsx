// src/pages/Register.jsx
import React, { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { register as registerAction } from '../features/auth/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Register(){
  const dispatch = useDispatch();
  const nav = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(()=>{
    let s = 0;
    if(password.length >= 8) s++;
    if(/[A-Z]/.test(password)) s++;
    if(/[0-9]/.test(password)) s++;
    if(/[^A-Za-z0-9]/.test(password)) s++;
    return s; // 0..4
  }, [password]);

  const strengthLabel = ['Very weak','Weak','Good','Strong','Very strong'][strength] || 'Very weak';
  const strengthColor  = ['bg-red-400','bg-orange-400','bg-yellow-400','bg-lime-500','bg-emerald-500'][strength] || 'bg-red-400';

  const onSubmit = async (e)=>{
    e.preventDefault();
    setError('');
    if(!name.trim()) return setError('Please enter your name.');
    if(!email.trim()) return setError('Please enter a valid email.');
    if(password.length < 6) return setError('Password must be at least 6 characters.');
    if(password !== confirm) return setError('Passwords do not match.');
    try{
      setLoading(true);
      await dispatch(registerAction({ name: name.trim(), email: email.trim(), password })).unwrap();
      nav('/', { replace: true });
    }catch(err){
      setError(err?.message || 'Registration failed. Please try again.');
    }finally{
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-stretch overflow-hidden">
      {/* Soft, neutral background (full viewport) */}
      <div className="fixed inset-0 -z-20 bg-gradient-to-br from-slate-50 via-white to-slate-100" />

      {/* Whisper grid texture */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          opacity: 0.06,
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.08) 1px, transparent 1px)
          `,
          backgroundSize: '26px 26px'
        }}
      />

      {/* Content container */}
      <div className="relative z-10 grid w-full max-w-6xl mx-auto md:grid-cols-2 gap-8 px-5 md:px-8 py-16 md:py-24 items-center">
        {/* Left: brand + quiet imagery (same vibe as Login) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .4 }}
          className="hidden md:block"
        >
          <div className="mb-8">
            <div className="inline-flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-indigo-600/10 text-indigo-700 flex items-center justify-center ring-1 ring-indigo-600/20">
                <svg width="22" height="22" viewBox="0 0 24 24">
                  <path d="M6 4h12a2 2 0 0 1 2 2v11.5a.5.5 0 0 1-.77.42l-2.46-1.64a2 2 0 0 0-1.12-.34H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v8h9.65c.54 0 1.06.16 1.5.45l1.85 1.23V6H6Z" fill="currentColor"/>
                </svg>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900">Join Kindle-ish</h1>
            </div>
            <p className="mt-3 text-slate-600 max-w-md">
              Create your account, explore curated titles, and build your library with instant access.
            </p>
          </div>

          <div className="relative">
            {/* subtle plate for 3D depth */}
            <div className="absolute -inset-4 rounded-3xl bg-white/60 blur-xl" />
            <div className="relative rounded-3xl overflow-hidden ring-1 ring-black/5 shadow-[0_25px_60px_rgba(0,0,0,0.12)]">
              <img
                src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1400&auto=format&fit=crop"
                alt=""
                className="w-full h-[420px] object-cover"
              />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-white/70 backdrop-blur-md ring-1 ring-black/5 p-3">
                <div className="font-semibold text-slate-800">Fast</div>
                <div className="text-slate-600">Sign up in seconds</div>
              </div>
              <div className="rounded-2xl bg-white/70 backdrop-blur-md ring-1 ring-black/5 p-3">
                <div className="font-semibold text-slate-800">Secure</div>
                <div className="text-slate-600">Protected data</div>
              </div>
              <div className="rounded-2xl bg-white/70 backdrop-blur-md ring-1 ring-black/5 p-3">
                <div className="font-semibold text-slate-800">Unlimited</div>
                <div className="text-slate-600">Read anywhere</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Glass register card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .35, delay: .05 }}
          className="relative"
        >
          {/* depth plate under card */}
          <div className="absolute inset-0 translate-y-3 translate-x-2 scale-[0.995] rounded-[28px] bg-black/5 blur-sm" aria-hidden="true" />

          {/* gradient frame */}
          <div className="relative rounded-[28px] p-[1px] bg-gradient-to-br from-white/70 via-white/40 to-white/70 ring-1 ring-black/5">
            {/* glass body */}
            <div className="rounded-[28px] bg-white/55 backdrop-blur-2xl ring-1 ring-black/10 shadow-[0_24px_80px_rgba(0,0,0,0.10)]">
              <div className="px-6 py-8 sm:px-8 sm:py-10">
                <div className="text-center mb-6 md:mb-7">
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">Create your account</h2>
                  <p className="mt-1 text-slate-600">Join and start your reading journey.</p>
                </div>

                <form className="space-y-4" onSubmit={onSubmit}>
                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Name</label>
                    <input
                      className="input w-full rounded-xl bg-white/80 text-slate-900 placeholder-slate-500 border border-slate-200 focus:border-slate-300 focus:ring-0"
                      placeholder="Your name"
                      value={name}
                      onChange={e=>setName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Email</label>
                    <input
                      className="input w-full rounded-xl bg-white/80 text-slate-900 placeholder-slate-500 border border-slate-200 focus:border-slate-300 focus:ring-0"
                      placeholder="you@example.com"
                      type="email"
                      value={email}
                      onChange={e=>setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Password</label>
                    <div className="relative">
                      <input
                        className="input w-full rounded-xl bg-white/80 text-slate-900 placeholder-slate-500 border border-slate-200 focus:border-slate-300 pr-24 focus:ring-0"
                        placeholder="Create a password"
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={e=>setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={()=>setShowPw(s=>!s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-200 transition ring-1 ring-black/5"
                      >
                        {showPw ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    {/* Strength meter */}
                    <div className="mt-2">
                      <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${strengthColor}`}
                          style={{ width: `${(strength/4)*100}%` }}
                        />
                      </div>
                      <div className="mt-1 text-xs text-slate-600">Strength: {strengthLabel}</div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Confirm password</label>
                    <div className="relative">
                      <input
                        className="input w-full rounded-xl bg-white/80 text-slate-900 placeholder-slate-500 border border-slate-200 focus:border-slate-300 pr-24 focus:ring-0"
                        placeholder="Re-enter password"
                        type={showPw2 ? 'text' : 'password'}
                        value={confirm}
                        onChange={e=>setConfirm(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={()=>setShowPw2(s=>!s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-200 transition ring-1 ring-black/5"
                      >
                        {showPw2 ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    className="btn w-full rounded-xl bg-indigo-600 text-white hover:shadow-md hover:bg-indigo-600/90 disabled:opacity-70 disabled:cursor-not-allowed"
                    disabled={loading}
                    type="submit"
                  >
                    {loading ? (
                      <span className="inline-flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="white" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"/>
                        </svg>
                        Creating account…
                      </span>
                    ) : 'Sign up'}
                  </button>
                </form>

                {/* Footer */}
                <div className="mt-5 flex items-center justify-between text-sm text-slate-700">
                  <span className="opacity-80">Already have an account?</span>
                  <Link to="/login" className="rounded-lg bg-white px-3 py-1.5 hover:bg-slate-50 transition ring-1 ring-black/5 shadow-sm">
                    Sign in
                  </Link>
                </div>

                <p className="mt-4 text-center text-xs text-slate-600">
                  By creating an account you agree to our Terms &amp; Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
