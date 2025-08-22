// src/pages/Home.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../api/client';
import BookCard from '../components/BookCard';
import { motion } from 'framer-motion';
import { Chip } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

/* ---------- Small helpers ---------- */

const Section = ({ title, subtitle, children, link }) => (
  <div className="mb-12">
    <div className="flex items-end justify-between mb-4">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{title}</h2>
        {subtitle && <p className="text-slate-600 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {link && (
        <Link
          to={link}
          className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium
                     text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 transition"
        >
          See all →
        </Link>
      )}
    </div>
    {children}
  </div>
);

const HScroll = ({ children }) => (
  <div className="relative">
    {/* Edge fades */}
    <div className="pointer-events-none absolute left-0 top-0 h-full w-6 bg-gradient-to-r from-white to-transparent z-10" />
    <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-white to-transparent z-10" />
    <div className="overflow-x-auto hide-scrollbar">
      <div className="flex gap-4 pr-4 snap-x snap-mandatory">
        {React.Children.map(children, (child) => (
          <div className="snap-start w-[160px] sm:w-[190px] md:w-[220px]">{child}</div>
        ))}
      </div>
    </div>
  </div>
);

/* ---------- Page ---------- */

export default function Home(){
  const [trending, setTrending] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [cats, setCats] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(()=>{
    setLoading(true);
    Promise.all([
      api.get('/api/books?size=10&sort=ratingsCount'),
      api.get('/api/books?size=10&sort=createdAt'),
      api.get('/api/books?size=200')
    ]).then(([t, n, all])=>{
      const tList = t.data?.content || [];
      const nList = n.data?.content || [];
      const allList = all.data?.content || [];

      setTrending(tList);
      setNewArrivals(nList);
      setAllBooks(allList);

      const setC = new Set(
        allList.map(b => (b.category || '').trim()).filter(Boolean)
      );
      setCats(Array.from(setC).slice(0, 14));
    }).finally(()=>setLoading(false));
  },[]);

  const coversByCategory = useMemo(()=>{
    const m = new Map();
    for(const b of allBooks){
      const cat = (b.category || '').trim().toLowerCase();
      if(!cat) continue;
      if(!m.has(cat)) m.set(cat, []);
      if (b.coverImageUrl) m.get(cat).push(b.coverImageUrl);
    }
    return m;
  }, [allBooks]);

  const pickCover = (categoryLabel) => {
    const key = (categoryLabel || '').trim().toLowerCase();
    const arr = coversByCategory.get(key);
    if(!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random()*arr.length)];
  };

  const featuredCats = useMemo(()=>{
    const base = cats.slice(0,4);
    const fallback = ['Programming','Fiction','Business','Self-Help'];
    return (base.length ? base : fallback).slice(0,4);
  },[cats]);

  // pool of covers for the hero
  const coverPool = useMemo(()=>{
    const seen = new Set();
    const imgs = [];
    for(const b of allBooks){
      if (b.coverImageUrl && !seen.has(b.coverImageUrl)){
        imgs.push(b.coverImageUrl);
        seen.add(b.coverImageUrl);
      }
      if (imgs.length >= 12) break;
    }
    return imgs;
  }, [allBooks]);

  const CategoryTile = ({ label }) => {
    const img = pickCover(label);
    return (
      <button
        onClick={() => navigate(`/search?category=${encodeURIComponent(label)}`)}
        className="rounded-2xl overflow-hidden ring-1 ring-black/5 shadow-[0_10px_30px_rgba(2,132,199,0.10)]
                   group text-left bg-white transform transition hover:-translate-y-0.5"
        aria-label={`Browse ${label}`}
      >
        {/* 4:5 ratio */}
        <div className="relative w-full pt-[125%] overflow-hidden">
          {img ? (
            <img
              alt={label}
              src={img}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 via-white to-teal-100" />
          )}
          <div className="absolute inset-x-0 bottom-0 p-2">
            <div className="inline-flex items-center gap-2 rounded-xl bg-black/35 backdrop-blur-md px-3 py-1 ring-1 ring-white/20">
              <span className="text-white font-medium text-sm drop-shadow">{label}</span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  /* ---------- Skeletons ---------- */
  const CardSkeleton = () => (
    <div className="rounded-2xl bg-white ring-1 ring-black/5 shadow-sm overflow-hidden">
      <div className="w-full pt-[140%] bg-slate-100 animate-pulse" />
      <div className="p-2">
        <div className="h-4 w-4/5 bg-slate-100 rounded mb-2 animate-pulse" />
        <div className="h-3 w-2/5 bg-slate-100 rounded animate-pulse" />
      </div>
    </div>
  );

  /* ---------- Single-row auto-scrolling hero strip ---------- */
  const HeroMarquee = () => {
    const row = coverPool.length ? coverPool.slice(0, 12) : [];
    if (!row.length) return null;

    // Duplicate the row so the loop is seamless when we translate -50%
    const tiles = [...row, ...row];

    return (
      <div className="hidden md:block relative">
        {/* Edge fades (tinted to match hero) */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-emerald-600/60 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-cyan-600/60 to-transparent z-10" />

        <div className="overflow-hidden rounded-2xl ring-1 ring-white/30 bg-white/10 backdrop-blur">
          <motion.div
            className="flex gap-3 py-3"
            style={{ width: 'max-content' }}
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 35, ease: 'linear', repeat: Infinity }}
          >
            {tiles.map((src, i) => (
              <div
                key={`${src}-${i}`}
                className="relative w-[120px] lg:w-[150px] aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_16px_30px_rgba(0,0,0,0.2)] ring-1 ring-white/30 shrink-0"
              >
                <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative space-y-10">
      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-emerald-50 via-white to-white" />
      <div className="pointer-events-none absolute -top-24 -left-24 w-[32rem] h-[32rem] rounded-full bg-emerald-200/20 blur-3xl -z-10" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 w-[28rem] h-[28rem] rounded-full bg-cyan-200/20 blur-3xl -z-10" />

      {/* HERO (single-row, slow-scrolling covers) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white"
      >
        <div className="absolute -top-16 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

        <div className="px-6 py-12 md:px-10 md:py-16 relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-tight">
              Your next favorite book is a click away
            </h1>
            <p className="mt-3 text-white/90">
              Discover trending titles, fresh releases, and curated picks—pay securely and read instantly.
            </p>

            {/* Quick category chips for fast entry */}
            {featuredCats.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {featuredCats.map(c => (
                  <Chip
                    key={c}
                    label={c}
                    onClick={()=>navigate(`/search?category=${encodeURIComponent(c)}`)}
                    className="!text-white !border-white/40 hover:!bg-white/15 !bg-white/10"
                    variant="outlined"
                  />
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/search"
                className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 bg-white text-gray-900
                           hover:shadow-lg transition font-semibold"
              >
                Explore Books
              </Link>
              <Link
                to="/library"
                className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 bg-white/10 backdrop-blur
                           border border-white/30 text-white hover:bg-white/15 transition font-semibold"
              >
                My Library
              </Link>
            </div>
          </div>

          {/* Single-row marquee */}
          <HeroMarquee />
        </div>
      </motion.section>

      {/* FEATURED CATEGORIES — tile row */}
      {featuredCats.length > 0 && (
        <Section title="Featured Categories" subtitle="Jump right in by what you love" link="/search">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featuredCats.map((c) => <CategoryTile key={c} label={c} />)}
          </div>
        </Section>
      )}

      {/* CATEGORIES — chip cloud */}
      {cats.length>0 && (
        <Section title="Browse by Category" subtitle="All sections at a glance" link="/search">
          <div className="flex flex-wrap gap-2">
            {cats.map(c => (
              <Link to={`/search?category=${encodeURIComponent(c)}`} key={c}>
                <Chip
                  label={c}
                  variant="outlined"
                  className="hover:bg-teal-50 hover:shadow-sm transition"
                />
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* TRENDING */}
      <Section title="Trending Now" subtitle="Popular with readers this week" link="/search">
        {loading && trending.length === 0 ? (
          <HScroll>{Array.from({length:8}).map((_,i)=><CardSkeleton key={i}/>)}</HScroll>
        ) : (
          <HScroll>{trending.map(b => <BookCard key={b.id} book={b} />)}</HScroll>
        )}
      </Section>

      {/* NEW ARRIVALS */}
      <Section title="New Arrivals" subtitle="Fresh picks just added" link="/search">
        {loading && newArrivals.length === 0 ? (
          <HScroll>{Array.from({length:8}).map((_,i)=><CardSkeleton key={i}/>)}</HScroll>
        ) : (
          <HScroll>{newArrivals.map(b => <BookCard key={b.id} book={b} />)}</HScroll>
        )}
      </Section>

      {/* CTA banner */}
      <div className="rounded-3xl bg-white ring-1 ring-black/5 p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-lg md:text-xl font-extrabold">Ready to dive in?</div>
          <div className="text-slate-600">Explore our full catalog and find something new.</div>
        </div>
        <Link
          to="/search"
          className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 bg-slate-900 text-white hover:bg-slate-800 transition font-semibold"
        >
          Browse all books
        </Link>
      </div>
    </div>
  );
}
