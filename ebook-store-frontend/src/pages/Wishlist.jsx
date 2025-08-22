// src/pages/Wishlist.jsx
import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist } from '../features/wishlist/wishlistSlice';
import { fetchBooks } from '../features/books/booksSlice';
import BookCard from '../components/BookCard';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Wishlist(){
  const dispatch = useDispatch();
  const ids = useSelector(s => s.wishlist.ids);
  const list = useSelector(s => s.books.list);

  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch]);
  useEffect(() => {
    // naive load; you might add an endpoint to fetch by ids later
    dispatch(fetchBooks({ page: 0, size: 60, sort: 'title' }));
  }, [dispatch]);

  // Safe content access + memoized filter
  const content = Array.isArray(list?.content) ? list.content : [];
  const books = useMemo(() => content.filter(b => ids.includes(b.id)), [content, ids]);

  return (
    <div className="relative">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-emerald-50 via-white to-white" />
      <div className="pointer-events-none absolute -top-24 -left-24 w-[28rem] h-[28rem] rounded-full bg-emerald-200/20 blur-3xl -z-10" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 w-[24rem] h-[24rem] rounded-full bg-cyan-200/20 blur-3xl -z-10" />

      {/* Hero */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white mb-5">
        <div className="px-5 py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight">Wishlist</h1>
            <p className="text-white/90 text-sm">All the books you’ve saved for later.</p>
          </div>
          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 ring-1 ring-white/40 px-3 py-1 text-sm">
              <span className="font-semibold">{books.length}</span> saved
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      {books.length === 0 ? (
        <EmptyState />
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 1 },
            show: {
              opacity: 1,
              transition: { staggerChildren: 0.04, delayChildren: 0.02 }
            }
          }}
        >
          {books.map(b => (
            <motion.div
              key={b.id}
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
              className="will-change-transform"
            >
              <BookCard book={b} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function EmptyState(){
  return (
    <div className="rounded-2xl border bg-white/90 p-8 text-center shadow-sm">
      <div className="mx-auto mb-3 grid place-items-center w-16 h-16 rounded-full bg-emerald-100">
        <span className="text-2xl">💚</span>
      </div>
      <h2 className="text-lg font-bold">No items yet</h2>
      <p className="text-slate-600 text-sm mt-1">
        Browse the catalog and tap the heart to save books here.
      </p>
      <div className="mt-4">
        <Link
          to="/search"
          className="inline-flex items-center justify-center rounded-xl px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 transition"
        >
          Explore books
        </Link>
      </div>
    </div>
  );
}
