// src/components/Reviews.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadReviews, addReview } from '../features/reviews/reviewsSlice';
import {
  Rating, TextField, Button, Divider, Avatar, Tooltip,
  LinearProgress, Chip, Collapse, IconButton
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Icons
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

// ---- helpers ---------------------------------------------------------------
function byNewest(a, b){
  const ad = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
  const bd = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
  return bd - ad;
}
const clampStar = (x)=> Math.min(5, Math.max(1, Math.round(Number(x||0))));

const timeAgo = (iso) => {
  if(!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff/1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s/60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h/24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
};

// ---- component -------------------------------------------------------------
export default function Reviews({ bookId }){
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const bucket = useSelector(s => s.reviews.byBook[bookId]) || { items: [], status: 'idle', posting: false, error: null };
  const { items, status, posting, error } = bucket;

  const { token, user } = useSelector(s=>s.auth);
  const loggedIn = Boolean(token);

  // local form state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [openForm, setOpenForm] = useState(false);

  useEffect(()=>{ dispatch(loadReviews(bookId)); }, [dispatch, bookId]);

  const sorted = useMemo(() => [...(items || [])].sort(byNewest), [items]);

  const myReview = useMemo(()=>{
    if(!loggedIn) return null;
    const uid = user?.id || user?._id;
    return sorted.find(r =>
      (uid && r.userId === uid) ||
      (!!user?.email && (r.userEmail === user.email))
    ) || null;
  }, [sorted, loggedIn, user]);

  // prefill if user has a review already
  useEffect(()=>{
    if (myReview) {
      setRating(Number(myReview.rating)||0);
      setComment(myReview.comment||'');
      setOpenForm(false); // keep closed by default when they already reviewed
    } else {
      setRating(0); setComment('');
      setOpenForm(loggedIn); // if logged in and no review yet → open
    }
  }, [myReview, loggedIn]);

  const avgRating = useMemo(()=>{
    if(!items?.length) return 0;
    const sum = items.reduce((a,r)=> a + Number(r.rating||0), 0);
    return Math.round((sum / items.length) * 10) / 10; // 1 decimal
  }, [items]);

  const histogram = useMemo(()=>{
    const counts = {1:0,2:0,3:0,4:0,5:0};
    for(const r of items || []){
      counts[clampStar(r.rating)]++;
    }
    return counts;
  }, [items]);

  const onSubmit = async () => {
    if(!loggedIn) { navigate('/login'); return; }
    if(!rating) { alert('Please provide a star rating.'); return; }
    await dispatch(addReview({ bookId, rating, comment: comment.trim() || null }));
    // server enforces 1 per user; store will refresh via slice → UI updates
  };

  // ---- UI ------------------------------------------------------------------
  return (
    <section aria-label="Customer reviews" className="w-full">
      {/* HEADER: title + count */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">Customer Reviews</h2>
        <div className="text-sm text-gray-600">
          {sorted.length} review{sorted.length===1 ? '' : 's'}
        </div>
      </div>

      {/* SUMMARY CARD: average + histogram + CTA */}
      <div className="mt-3 rounded-2xl border bg-white/80 backdrop-blur p-4 md:p-5 shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
        <div className="grid md:grid-cols-3 gap-4 items-center">
          {/* Avg badge */}
          <div className="md:col-span-1">
            <div className="inline-flex items-center gap-3 rounded-2xl px-4 py-3 ring-1 ring-emerald-200/70 bg-gradient-to-r from-emerald-50 to-teal-50">
              <div className="text-3xl font-black text-emerald-700">{avgRating.toFixed(1)}</div>
              <div className="flex flex-col">
                <Rating readOnly value={avgRating} precision={0.1} size="small"/>
                <div className="text-xs text-gray-600">{sorted.length} total</div>
              </div>
            </div>
          </div>

          {/* Histogram */}
          <div className="md:col-span-2">
            <div className="grid grid-cols-1 gap-1.5">
              {[5,4,3,2,1].map(star => {
                const count = histogram[star] || 0;
                const pct = sorted.length ? (count / sorted.length) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <div className="w-10 text-xs text-gray-700 tabular-nums">{star}★</div>
                    <div className="flex-1">
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 8, borderRadius: 999,
                          backgroundColor: 'rgba(16,185,129,.15)',
                          '& .MuiLinearProgress-bar': { borderRadius: 999 }
                        }}
                      />
                    </div>
                    <div className="w-10 text-right text-xs text-gray-600 tabular-nums">{count}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CTA Row */}
        <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            {myReview && <Chip size="small" color="success" label="You reviewed this" />}
            {!loggedIn && <Chip size="small" variant="outlined" label="Sign in to review" />}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outlined"
              size="small"
              className="!rounded-xl"
              onClick={()=> setOpenForm(o=>!o)}
              startIcon={<RateReviewOutlinedIcon/>}
              endIcon={openForm ? <ExpandLessIcon/> : <ExpandMoreIcon/>}
            >
              {myReview ? (openForm ? 'Hide your review' : 'Edit your review') : (openForm ? 'Hide form' : 'Write a review')}
            </Button>
          </div>
        </div>

        {/* FORM */}
        <Collapse in={openForm}>
          <Divider className="!my-4" />
          <div className="grid md:grid-cols-3 gap-4">
            {/* Avatar / identity */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3">
                <Avatar sx={{ width: 40, height: 40 }}>
                  {(user?.email?.[0] || 'U').toUpperCase()}
                </Avatar>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {loggedIn ? (user?.email || 'Signed in') : 'Guest'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {loggedIn ? (myReview ? 'Update your review' : 'Share your experience') : 'Please sign in to post'}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <div className="text-sm font-medium text-gray-800 mb-1">Your rating</div>
                <Rating
                  aria-label="Your star rating"
                  precision={1}
                  value={rating}
                  onChange={(_, v)=> setRating(v || 0)}
                />
              </div>
            </div>

            {/* Comment */}
            <div className="md:col-span-2">
              <div className="text-sm font-medium text-gray-800 mb-1">Your review</div>
              <TextField
                aria-label="Your written review"
                placeholder="What did you like or dislike? Keep it helpful for others…"
                value={comment}
                onChange={e=> setComment(e.target.value)}
                multiline
                minRows={3}
                fullWidth
                inputProps={{ maxLength: 1200 }}
                helperText={`${comment.length}/1200`}
                InputProps={{ sx: { backgroundColor: 'white', borderRadius: 2 } }}
              />

              <div className="mt-3 flex items-center gap-3">
                {loggedIn ? (
                  <Button
                    variant="contained"
                    onClick={onSubmit}
                    disabled={posting || !rating}
                    className="!rounded-xl"
                  >
                    {posting ? 'Submitting…' : (myReview ? 'Update review' : 'Submit review')}
                  </Button>
                ) : (
                  <Tooltip title="Login required">
                    <span>
                      <Button
                        variant="contained"
                        onClick={()=> navigate('/login')}
                        className="!rounded-xl"
                      >
                        Sign in to review
                      </Button>
                    </span>
                  </Tooltip>
                )}
                {error && <div className="text-sm text-red-600">{String(error)}</div>}
              </div>
            </div>
          </div>
        </Collapse>
      </div>

      {/* LIST --------------------------------------------------------------- */}
      <div className="mt-6">
        {status==='loading' && (
          <div className="space-y-3">
            {Array.from({length: 3}).map((_,i)=>(
              <div key={i} className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse"/>
                  <div className="flex-1">
                    <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-24 bg-gray-200 rounded mt-2 animate-pulse" />
                    <div className="h-16 w-full bg-gray-200 rounded mt-3 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {status!=='loading' && sorted.length===0 && (
          <div className="rounded-2xl border bg-white p-6 text-gray-700 text-center">
            No reviews yet. Be the first to share your thoughts.
          </div>
        )}

        <AnimatePresence initial={false}>
          {sorted.map(r => (
            <motion.article
              key={r.id || r.userId || r.userEmail}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: .18 }}
              className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <Avatar sx={{ width: 36, height: 36 }}>
                  {(r.userName?.[0] || r.userEmail?.[0] || 'U').toUpperCase()}
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="truncate">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {r.userName || r.userEmail || 'Anonymous'}
                      </div>
                      <div className="text-xs text-gray-500">{timeAgo(r.createdAt)}</div>
                    </div>
                    <Rating readOnly value={Number(r.rating)||0} size="small" />
                  </div>
                  {r.comment && (
                    <p className="mt-2 text-gray-800 leading-relaxed whitespace-pre-wrap">
                      {r.comment}
                    </p>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
