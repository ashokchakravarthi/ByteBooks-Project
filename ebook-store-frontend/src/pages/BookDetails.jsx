// src/pages/BookDetails.jsx
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBook } from '../features/books/booksSlice';
import { useParams } from 'react-router-dom';
import { addToCart } from '../features/cart/cartSlice';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { Button, Chip, Divider, IconButton, Tooltip } from '@mui/material';
import { addWishlist, removeWishlist } from '../features/wishlist/wishlistSlice';
import { inr } from '../utils/format';
import Reviews from '../components/Reviews';
import { motion, useReducedMotion } from 'framer-motion';
import { api } from '../api/client';
import SimilarBooks from '../components/SimilarBooks';

export default function BookDetails(){
  const { id } = useParams();
  const dispatch = useDispatch();
  const book = useSelector(s=>s.books.current);
  const wished = useSelector(s=>s.wishlist.ids.includes(id));
  const [loading, setLoading] = useState(true);

  const [sim, setSim] = useState({ byAuthor: [], byCategory: [], loading: false });

  const reviewsRef = useRef(null);
  const similarRef = useRef(null);

  // Prefer lighter animations on low-power/low-motion devices
  const reduceMotion = useReducedMotion();

  // Only use backdrop-blur where the engine supports fast compositing
  const supportsBackdrop =
    typeof window !== 'undefined' &&
    (CSS?.supports?.('backdrop-filter: blur(1px)') ||
     CSS?.supports?.('-webkit-backdrop-filter: blur(1px)'));

  useEffect(()=>{
    setLoading(true);
    dispatch(fetchBook(id)).finally(()=>setLoading(false));
  },[dispatch, id]);

  useEffect(()=>{
    const loadSimilar = async ()=>{
      if(!book) return;
      setSim(s=>({ ...s, loading:true }));
      try{
        const [catRes, authRes] = await Promise.all([
          book.category
            ? api.get('/api/books', { params: { category: book.category, page: 0, size: 12, sort: 'title' }})
            : Promise.resolve({ data: { content: [] }}),
          book.author
            ? api.get('/api/books/search', { params: { q: book.author, page: 0, size: 12, sort: 'title' }})
            : Promise.resolve({ data: { content: [] }}),
        ]);
        const excludeSelf = b => b.id !== book.id;
        const byAuthorRaw   = (authRes.data?.content || []).filter(excludeSelf);
        const byCategoryRaw = (catRes.data?.content  || []).filter(excludeSelf);
        const seen = new Set(byAuthorRaw.map(b=>b.id));
        const byCategory = byCategoryRaw.filter(b=>!seen.has(b.id));
        const byAuthor   = byAuthorRaw;
        setSim({ byAuthor, byCategory, loading:false });
      }catch{
        setSim({ byAuthor: [], byCategory: [], loading:false });
      }
    };
    loadSimilar();
  }, [book]);

  const ratingValue = useMemo(()=>{
    const v = Number(book?.averageRating || 0);
    return Number.isFinite(v) ? Math.max(0, Math.min(5, v)) : 0;
  }, [book]);

  const jumpTo = (ref) => ref?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  if(loading) {
    return (
      <div className="relative">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50 via-white to-white" />
        <div className="max-w-[1200px] mx-auto p-4 md:p-6">
          <div className="grid md:grid-cols-12 gap-6">
            <div className="md:col-span-5 rounded-3xl bg-white/60 animate-pulse" style={{ aspectRatio:'3 / 4' }} />
            <div className="md:col-span-7 space-y-4">
              <div className="h-9 w-3/4 bg-white/60 rounded-xl animate-pulse"/>
              <div className="h-4 w-1/3 bg-white/60 rounded-xl animate-pulse"/>
              <div className="h-10 w-40 bg-white/60 rounded-xl animate-pulse"/>
              <div className="h-32 w-full bg-white/60 rounded-2xl animate-pulse"/>
              <div className="flex gap-3">
                <div className="h-10 w-40 bg-white/60 rounded-xl animate-pulse"/>
                <div className="h-10 w-40 bg-white/60 rounded-xl animate-pulse"/>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if(!book) return <div className="text-red-600">Book not found.</div>;

  return (
    <div className="relative">
      {/* Lightweight background layers (no backdrop-filter here) */}
      <div className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-b from-indigo-50 via-white to-white" />
      <div className="pointer-events-none absolute -top-24 -left-24 w-[32rem] h-[32rem] rounded-full bg-indigo-200/20 blur-3xl -z-10" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 w-[28rem] h-[28rem] rounded-full bg-fuchsia-200/20 blur-3xl -z-10" />

      {/* Sticky section pills — small surface can keep blur */}
      <div className="sticky top-[64px] z-20" style={{ willChange:'transform' }}>
        <div className="mx-auto max-w-[1200px] px-4 md:px-6 py-2">
          <div
            className="inline-flex gap-2 rounded-2xl border shadow-sm p-1"
            style={{
              background: supportsBackdrop ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.9)',
              backdropFilter: supportsBackdrop ? 'saturate(160%) blur(12px)' : undefined,
              WebkitBackdropFilter: supportsBackdrop ? 'saturate(160%) blur(12px)' : undefined,
              borderColor: 'rgba(255,255,255,.35)'
            }}
          >
            <button className="px-3 py-1.5 rounded-xl text-sm font-medium bg-white/70">Overview</button>
            <button onClick={()=>jumpTo(reviewsRef)} className="px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-white/70">Reviews</button>
            <button onClick={()=>jumpTo(similarRef)} className="px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-white/70">Similar</button>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto p-4 md:p-6">
        {/* Top area */}
        <div className="grid md:grid-cols-12 gap-6">
          {/* Cover card (GPU layer) */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}
            className="md:col-span-5 rounded-3xl overflow-hidden ring-1 ring-black/5 bg-white/80 shadow-[0_12px_36px_rgba(0,0,0,0.08)] transform-gpu"
            style={{ aspectRatio:'3 / 4', willChange:'transform' }}
          >
            <div className="relative w-full h-full">
              <img
                src={book.coverImageUrl}
                alt={book.title}
                className="relative z-10 w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </motion.div>

          {/* Details panel — remove heavy blur; keep translucent */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut', delay: reduceMotion ? 0 : 0.03 }}
            className="md:col-span-7 rounded-3xl p-5 md:p-7 shadow-[0_12px_36px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
            style={{
              background: 'rgba(255,255,255,.92)',
              // No backdropFilter here (big surface) to avoid scroll jank
              contain: 'content',         // paint/layout containment for cheaper scroll
              willChange: 'transform'
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">{book.title}</h1>
                <div className="mt-1 text-gray-600 text-sm">
                  by <span className="font-medium text-gray-800">{book.author}</span>
                </div>
              </div>
              <div className="shrink-0">
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  icon={<SellOutlinedIcon fontSize="small" />}
                  label={book.category || 'General'}
                />
              </div>
            </div>

            {/* Rating + count + jump */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-600 px-3 py-1">
                <StarRoundedIcon fontSize="small" />
                <span className="font-semibold">{ratingValue.toFixed(1)}</span>
              </div>
              <div className="text-sm text-gray-500">
                {book.ratingsCount || 0} rating{(book.ratingsCount||0)===1?'':'s'}
              </div>
              <Button
                size="small"
                variant="text"
                startIcon={<ArrowDownwardIcon />}
                onClick={()=>jumpTo(reviewsRef)}
              >
                Read reviews
              </Button>
            </div>

            {/* Price */}
            <div className="mt-4">
              <div className="text-2xl md:text-3xl font-extrabold">{inr(book.price)}</div>
              <div className="text-xs text-gray-500">Inclusive of all taxes</div>
            </div>

            {/* Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddShoppingCartIcon />}
                className="!rounded-2xl !px-5 !py-2.5"
                onClick={()=>dispatch(addToCart({bookId: id, quantity: 1}))}
              >
                Add to cart
              </Button>

              <Button
                variant="outlined"
                color={wished ? "secondary" : "inherit"}
                startIcon={wished ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                className="!rounded-2xl !px-5 !py-2.5"
                onClick={()=> wished? dispatch(removeWishlist(id)) : dispatch(addWishlist(id))}
              >
                {wished ? 'Wishlisted' : 'Wishlist'}
              </Button>

              <Tooltip title="This is a digital eBook">
                <span className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <LocalLibraryIcon fontSize="small" />
                  eBook • Instant access in Library
                </span>
              </Tooltip>
            </div>

            {/* Quick meta tiles */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Author', value: book.author || '-' },
                { label: 'Category', value: book.category || '-' },
                { label: 'ISBN', value: book.isbn || '-' },
              ].map((m, i) => (
                <div key={i}
                  className="rounded-2xl border p-4 shadow-sm"
                  style={{ background:'rgba(255,255,255,.9)', borderColor:'rgba(0,0,0,.06)' }}
                >
                  <div className="text-xs text-gray-500">{m.label}</div>
                  <div className="font-semibold text-gray-800">{m.value}</div>
                </div>
              ))}
            </div>

            {/* Description card */}
            <div
              className="mt-6 rounded-3xl border p-5 shadow-sm"
              style={{ background:'rgba(255,255,255,.92)', borderColor:'rgba(0,0,0,.06)' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <InfoOutlinedIcon fontSize="small" className="text-gray-500"/>
                <h2 className="font-bold text-gray-800">About this book</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">{book.description}</p>
              {book.authorBio && (
                <>
                  <Divider className="!my-4" />
                  <div className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-800">About the author: </span>
                    {book.authorBio}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Reviews — virtualize paint when off-screen */}
        <div
          ref={reviewsRef}
          className="mt-10 md:mt-12 rounded-3xl ring-1 ring-black/5 p-5 md:p-6 shadow-[0_12px_36px_rgba(0,0,0,0.06)]"
          style={{
            background:'rgba(255,255,255,.96)',
            contentVisibility: 'auto',
            containIntrinsicSize: '800px',
          }}
        >
          <Reviews bookId={id} />
        </div>

        {/* Similar — same optimization */}
        <div
          ref={similarRef}
          className="mt-10 md:mt-12 space-y-8"
          style={{ contentVisibility:'auto', containIntrinsicSize:'700px' }}
        >
          {sim.loading ? (
            <div className="animate-pulse text-gray-500">Loading similar books…</div>
          ) : (
            <>
              {!!sim.byAuthor.length && (
                <SimilarBooks title={`More by ${book.author || 'this author'}`} books={sim.byAuthor} />
              )}
              {!!sim.byCategory.length && (
                <SimilarBooks title={`Because you like ${book.category || 'this category'}`} books={sim.byCategory} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Sticky mobile checkout/wishlist bar — no backdrop blur (smoother) */}
      <div className="fixed inset-x-0 bottom-0 z-20 md:hidden" style={{ willChange:'transform' }}>
        <div className="mx-3 mb-3 rounded-2xl bg-white/96 shadow-[0_10px_30px_rgba(0,0,0,0.12)] border">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="text-xs text-gray-500">Price</div>
              <div className="text-lg font-extrabold">{inr(book.price)}</div>
            </div>
            <div className="flex items-center gap-2">
              <IconButton
                color={wished ? 'secondary' : 'default'}
                onClick={()=> wished? dispatch(removeWishlist(id)) : dispatch(addWishlist(id))}
              >
                {wished ? <FavoriteIcon/> : <FavoriteBorderIcon/>}
              </IconButton>
              <Button
                variant="contained"
                startIcon={<AddShoppingCartIcon/>}
                className="!rounded-xl"
                onClick={()=>dispatch(addToCart({bookId: id, quantity: 1}))}
              >
                Add
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
