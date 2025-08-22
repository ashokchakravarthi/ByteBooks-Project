// src/pages/PaymentSuccess.jsx
import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function Copyable({ label, value }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/5 px-3 py-2.5">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wide text-white/70">{label}</div>
        <div className="truncate font-semibold text-white">{value || '—'}</div>
      </div>
      <button
        onClick={copy}
        className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white hover:bg-white/20 transition"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export default function PaymentSuccess(){
  const [params] = useSearchParams();
  const paymentId = params.get('payment_id');
  const plinkId   = params.get('plink_id');

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center overflow-hidden">
      {/* Background gradient & glassy blobs */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700" />
      <div className="absolute -top-24 -left-20 h-[420px] w-[420px] rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-24 h-[520px] w-[520px] rounded-full bg-black/10 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_60%,rgba(255,255,255,0.08)_100%)]" />

      {/* Subtle confetti bars */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ delay: .3, duration: .8 }}
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.06) 0 2px, transparent 2px 10px)' }}
      />

      {/* Card with gradient border (glass) */}
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        className="relative max-w-xl w-[92%] sm:w-[560px]"
      >
        {/* gradient border wrapper */}
        <div className="relative rounded-3xl p-[1px] bg-gradient-to-r from-white/30 via-white/10 to-white/30">
          <div className="rounded-3xl bg-white/10 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <div className="px-6 py-8 sm:px-8 sm:py-10">
              {/* success badge */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: .1, type: 'spring', stiffness: 300, damping: 18 }}
                className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/90 text-white shadow-lg ring-1 ring-white/40"
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M20 7L9 18l-5-5" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </motion.div>

              <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Payment successful
                </h1>
                <p className="mt-2 text-white/80">
                  Your eBook(s) have been added to your Library. You can start reading right away.
                </p>
              </div>

              {/* details */}
              <div className="mt-6 space-y-3">
                <Copyable label="Payment ID" value={paymentId} />
                <Copyable label="Payment Link ID" value={plinkId} />
              </div>

              {/* divider */}
              <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />

              {/* actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to="/library"
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-white px-5 py-2.5 font-semibold text-gray-900 shadow-md hover:shadow-lg transition"
                >
                  Open My Library
                </Link>
                <Link
                  to="/search"
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 font-semibold text-white hover:bg-white/20 transition"
                >
                  Continue Browsing
                </Link>
              </div>

              {/* tiny footnote */}
              <p className="mt-4 text-center text-xs text-white/70">
                A receipt has been sent to your email (if provided during checkout).
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
