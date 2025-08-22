// src/pages/Library.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { api } from '../api/client';
import PdfFlipViewer from '../components/PdfFlipViewer';
import CloseIcon from '@mui/icons-material/Close';
import { motion, AnimatePresence } from 'framer-motion';

export default function Library(){
  const [items, setItems] = useState([]); // [{ id, bookId, purchasedAt, book: {...} }]
  const [loading, setLoading] = useState(true);

  // simple local search (UI only)
  const [term, setTerm] = useState('');

  // viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerTitle, setViewerTitle] = useState('');
  const [viewerUrl, setViewerUrl] = useState('');
  const [viewerLoading, setViewerLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null); // for shared element animation

  useEffect(()=> {
    const load = async ()=>{
      try{
        setLoading(true);
        const { data: raw } = await api.get('/api/library');
        const enriched = await Promise.all(
          (raw || []).map(async li => {
            try{
              const { data: book } = await api.get(`/api/books/${li.bookId}`);
              return { ...li, book };
            }catch{
              return { ...li, book: { id: li.bookId, title: li.bookId } };
            }
          })
        );
        setItems(enriched);
      } finally {
        setLoading(false);
      }
    };
    load();
  },[]);

  // Open protected PDF → blob URL → flip viewer
  const openViewer = useCallback(async (book) => {
    if(!book) return;
    setSelectedId(book.id || book.title);
    setViewerTitle(book.title || '');
    setViewerLoading(true);
    setViewerOpen(true);
    try{
      const res = await api.get(`/api/library/read/by-title/${encodeURIComponent(book.title)}`, {
        responseType: 'blob',
        headers: { Accept: 'application/pdf' },
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setViewerUrl(url);
    }catch(err){
      const msg = err?.response?.data || err?.message || 'Failed to open book';
      alert(typeof msg === 'string' ? msg : 'Failed to open book');
      setViewerOpen(false);
      setSelectedId(null);
    }finally{
      setViewerLoading(false);
    }
  },[]);

  const closeViewer = useCallback(() => {
    if (viewerUrl) URL.revokeObjectURL(viewerUrl);
    setViewerUrl('');
    setViewerOpen(false);
    // let the modal exit animation play, then clear selection
    setTimeout(() => setSelectedId(null), 250);
  }, [viewerUrl]);

  // Close on ESC
  useEffect(()=>{
    const onKey = (e)=>{ if(e.key === 'Escape') closeViewer(); };
    if(viewerOpen) window.addEventListener('keydown', onKey);
    return ()=> window.removeEventListener('keydown', onKey);
  },[viewerOpen, closeViewer]);

  const filtered = useMemo(()=>{
    const q = term.trim().toLowerCase();
    if(!q) return items;
    return items.filter(({book})=>{
      const t = (book?.title || '').toLowerCase();
      const a = (book?.author || '').toLowerCase();
      return t.includes(q) || a.includes(q);
    });
  },[items, term]);

  const containerVariants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { staggerChildren: 0.04, when: 'beforeChildren' } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 8, scale: 0.98 },
    show:   { opacity: 1, y: 0, scale: 1 }
  };

  /* ---------- UI ---------- */

  const Header = () => (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white mb-5">
      <div className="absolute -top-16 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-10 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      <div className="px-5 md:px-8 py-6 md:py-8 relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Your Library</h1>
          <p className="text-white/90 text-sm mt-1">
            {loading ? 'Fetching your purchases…' : `${items.length} item${items.length===1?'':'s'} purchased`}
          </p>
        </div>

        {/* Search (local, no backend call) */}
        <div className="w-full md:w-[360px]">
          <div className="relative">
            <input
              value={term}
              onChange={e=>setTerm(e.target.value)}
              placeholder="Search by title or author…"
              className="w-full rounded-2xl pl-10 pr-3 py-2.5 bg-white/15 border border-white/25 text-white placeholder-white/70
                         focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur"
              aria-label="Search in library"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 opacity-90" width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M21 21l-4.3-4.3M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );

  const EmptyState = () => (
    <div className="rounded-3xl border bg-white p-10 text-center shadow-sm">
      <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 24 24" className="text-emerald-600">
          <path fill="currentColor" d="M6 4h9a4 4 0 0 1 4 4v12H6V4Zm2 6h9V8a2 2 0 0 0-2-2H8v4Z"/>
        </svg>
      </div>
      <h3 className="text-lg font-semibold">No purchases yet</h3>
      <p className="text-slate-600 mt-1">Browse the store and add your first eBook to start reading instantly.</p>
      <a href="/search" className="inline-flex mt-4 rounded-xl bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-700 transition">
        Explore books
      </a>
    </div>
  );

  if(loading){
    return (
      <div>
        <Header />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({length: 12}).map((_,i)=>(
            <div key={i} className="rounded-2xl overflow-hidden border border-gray-200/60 bg-white shadow-sm">
              <div className="w-full pt-[150%] relative overflow-hidden">
                <div className="absolute inset-0 bg-gray-200 animate-pulse" />
              </div>
              <div className="p-3">
                <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                <div className="h-3 w-1/2 bg-gray-200 rounded mt-2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Header />

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
        >
          {filtered.map(({ id, purchasedAt, book }) => {
            const lid = `book-${book?.id || id}`;
            const dateStr = purchasedAt ? new Date(purchasedAt).toLocaleDateString() : null;

            return (
              <motion.button
                key={id}
                variants={itemVariants}
                onClick={()=> openViewer(book)}
                className="group relative overflow-hidden rounded-2xl border border-gray-200/70 bg-white text-left
                           shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
                title={`Open "${book?.title}"`}
                whileTap={{ scale: 0.98 }}
                aria-label={`Open ${book?.title}`}
              >
                {/* fixed 2:3 cover */}
                <motion.div layoutId={lid} className="relative w-full pt-[150%] overflow-hidden">
                  <img
                    src={book?.coverImageUrl}
                    alt={book?.title || 'Book'}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    onError={(e)=>{ e.currentTarget.style.opacity = 0.4; }}
                  />
                  {/* soft gradient + purchased badge */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                  {dateStr && (
                    <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-lg bg-black/45 backdrop-blur px-2 py-1 text-[11px] text-white ring-1 ring-white/20">
                      Purchased {dateStr}
                    </div>
                  )}
                  {/* subtle shine on hover */}
                  <div
                    className="absolute -inset-x-1 -top-1 h-1/2 opacity-0 group-hover:opacity-50 transition duration-500"
                    style={{ background: 'linear-gradient(120deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 60%)' }}
                  />
                </motion.div>

                <div className="p-3">
                  <div className="font-semibold line-clamp-2" title={book?.title}>{book?.title}</div>
                  <div className="text-sm text-gray-500">{book?.author}</div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 text-emerald-700 text-sm font-medium">
                      Read now
                      <svg width="14" height="14" viewBox="0 0 24 24" className="opacity-80">
                        <path fill="currentColor" d="M5 12h12l-5-5 1.4-1.4L21.8 12l-8.4 6.4L12 17l5-5H5z"/>
                      </svg>
                    </div>
                    <div className="text-[11px] text-slate-500 opacity-0 group-hover:opacity-100 transition">
                      Flip-view
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {/* Fullscreen flipbook viewer with shared element & smooth transitions */}
      <AnimatePresence>
        {viewerOpen && (
          <div className="fixed inset-0 z-50">
            {/* backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={closeViewer}
            />

            {/* full-width glass layer (covers entire viewport) */}
            <motion.div
              className="absolute inset-0 overflow-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                layoutId={selectedId ? `book-${selectedId}` : undefined}
                className="min-h-full w-full rounded-none sm:rounded-3xl bg-white/80 backdrop-blur-xl
                           ring-1 ring-black/10 shadow-2xl relative"
                initial={{ y: 20, scale: 0.98 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 20, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
              >
                {/* header (full width) */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-b from-white/85 to-transparent backdrop-blur-xl">
                  <div className="font-semibold text-gray-800 truncate pr-3">{viewerTitle}</div>
                  <button
                    onClick={closeViewer}
                    className="inline-flex items-center gap-2 rounded-xl bg-black/10 hover:bg-black/20 text-gray-800 px-3 py-1.5 transition"
                  >
                    <CloseIcon fontSize="small" /> Close
                  </button>
                </div>

                {/* body (book stays centered/max-width) */}
                <div className="px-2 pb-6 sm:px-6">
                  {viewerLoading ? (
                    <div className="py-16 text-center">
                      <div className="mx-auto w-16 h-16 rounded-2xl border-4 border-emerald-200 border-t-emerald-600 animate-spin mb-4" />
                      <div className="text-sm text-gray-700">Loading PDF…</div>
                    </div>
                  ) : (
                    <div className="mx-auto max-w-[1200px]">
                      <PdfFlipViewer fileUrl={viewerUrl} />
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
