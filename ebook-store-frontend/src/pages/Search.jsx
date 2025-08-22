// src/pages/Search.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import BookCard from '../components/BookCard';
import {
  TextField, MenuItem, Select, InputLabel, FormControl,
  Chip, Button, Tooltip
} from '@mui/material';
import { motion } from 'framer-motion';

// icons
import SearchIcon from '@mui/icons-material/Search';
import CategoryIcon from '@mui/icons-material/Category';
import SortIcon from '@mui/icons-material/Sort';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';

export default function Search(){
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const size = 12;

  // URL is the single source of truth
  const q        = params.get('q') || '';
  const category = params.get('category') || '';
  const sort     = params.get('sort') || 'title';
  const page     = Number(params.get('page') || 0);

  const [data, setData] = useState({ content: [], totalElements: 0 });
  const [loading, setLoading] = useState(false);

  // patch URL helper (resets page unless you explicitly set it)
  const patchParams = (patch) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => {
      const val = (typeof v === 'string') ? v : String(v);
      if (val === '' || v === null || v === undefined) next.delete(k);
      else next.set(k, val);
    });
    if (!('page' in patch)) next.set('page', '0');
    setParams(next, { replace: true });
  };

  // Fetch on URL change
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const qv  = sp.get('q') || '';
    const cv  = (sp.get('category') || '');
    const sv  = sp.get('sort') || 'title';
    const pv  = Number(sp.get('page') || 0);

    const url = qv
      ? `/api/books/search?q=${encodeURIComponent(qv)}&page=${pv}&size=${size}${sv ? `&sort=${sv}` : ''}`
      : `/api/books?${cv ? `category=${encodeURIComponent(cv)}&` : ''}page=${pv}&size=${size}${sv ? `&sort=${sv}` : ''}`;

    setLoading(true);
    api.get(url)
      .then(r => setData(r.data || { content: [], totalElements: 0 }))
      .finally(()=> setLoading(false));
  }, [location.search]);

  const totalPages = useMemo(() => {
    const total = (data?.totalElements ?? 0);
    return Math.max(1, Math.ceil(total / size));
  }, [data?.totalElements]);

  const showingRange = useMemo(()=>{
    const start = page * size + 1;
    const end   = Math.min((page+1)*size, data?.totalElements || 0);
    return data?.totalElements ? `${start}–${end} of ${data.totalElements}` : '—';
  }, [page, size, data?.totalElements]);

  // quick category suggestions from current results (fallback to a few common ones)
  const catSuggestions = useMemo(()=>{
    const set = new Set(
      (data?.content || [])
        .map(b => (b.category || '').trim())
        .filter(Boolean)
    );
    const derived = Array.from(set).slice(0, 8);
    if (derived.length) return derived;
    return ['Programming','Fiction','Business','Self-Help','Science','History'];
  }, [data?.content]);

  const isEmpty = !loading && (!data?.content || data.content.length === 0);

  return (
    <div className="space-y-6">
      {/* FILTER BAR - glass card with icons */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-10"
      >
        <div className="mx-auto max-w-[1200px] px-3">
          <div
            className="rounded-2xl border bg-white/70 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.04)]"
          >
            <div className="p-3 md:p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Search */}
              <TextField
                size="small"
                label="Search books"
                value={q}
                onChange={(e)=> {
                  const val = e.target.value.trimStart();
                  patchParams({ q: val, category: '' });
                }}
                InputProps={{
                  startAdornment: (
                    <div className="pl-2 pr-1 text-slate-500">
                      <SearchIcon fontSize="small" />
                    </div>
                  )
                }}
              />

              {/* Category (free text) */}
              <TextField
                size="small"
                label="Category"
                value={category}
                onChange={(e)=> {
                  const cat = e.target.value.trim();
                  patchParams({ category: cat, q: '' });
                }}
                placeholder="e.g., Programming"
                InputProps={{
                  startAdornment: (
                    <div className="pl-2 pr-1 text-slate-500">
                      <CategoryIcon fontSize="small" />
                    </div>
                  )
                }}
              />

              {/* Sort */}
              <FormControl size="small">
                <InputLabel id="sort-lb"><span className="inline-flex items-center gap-1"><SortIcon fontSize="inherit"/> Sort</span></InputLabel>
                <Select
                  labelId="sort-lb" label="Sort"
                  value={sort}
                  onChange={(e)=> patchParams({ sort: e.target.value })}
                >
                  <MenuItem value="title">Title</MenuItem>
                  <MenuItem value="createdAt">Newest</MenuItem>
                  <MenuItem value="ratingsCount">Popularity</MenuItem>
                  <MenuItem value="price">Price</MenuItem>
                </Select>
              </FormControl>

              {/* Pager + Clear */}
              <div className="flex items-center justify-between md:justify-end gap-2">
                <div className="hidden md:block text-xs text-slate-600">{showingRange}</div>
                <div className="flex items-center gap-1">
                  <Tooltip title="Previous page">
                    <span>
                      <Button
                        size="small"
                        variant="outlined"
                        className="!rounded-xl"
                        onClick={()=> patchParams({ page: String(Math.max(0, page-1)) })}
                        disabled={page<=0}
                        startIcon={<ArrowBackIosNewRoundedIcon fontSize="inherit" />}
                      >
                        Prev
                      </Button>
                    </span>
                  </Tooltip>
                  <Tooltip title="Next page">
                    <span>
                      <Button
                        size="small"
                        variant="outlined"
                        className="!rounded-xl"
                        onClick={()=> patchParams({ page: String(Math.min(totalPages-1, page+1)) })}
                        disabled={page>=totalPages-1}
                        endIcon={<ArrowForwardIosRoundedIcon fontSize="inherit" />}
                      >
                        Next
                      </Button>
                    </span>
                  </Tooltip>
                </div>

                <Tooltip title="Clear filters">
                  <Button
                    size="small"
                    className="!rounded-xl"
                    onClick={()=> patchParams({ q:'', category:'', page:'0' })}
                    startIcon={<ClearAllIcon fontSize="inherit" />}
                  >
                    Clear
                  </Button>
                </Tooltip>
              </div>
            </div>

            {/* Quick chips row */}
            <div className="px-3 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Quick categories:</span>
                {catSuggestions.map(c => (
                  <Chip
                    key={c}
                    size="small"
                    label={c}
                    variant={c === category ? 'filled' : 'outlined'}
                    color={c === category ? 'primary' : 'default'}
                    onClick={()=> patchParams({ category: c, q: '' })}
                    className="hover:shadow-sm"
                  />
                ))}
                <span className="ml-auto text-xs text-slate-500">
                  Page {page+1} / {Math.max(1, totalPages)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* RESULTS GRID */}
      <div className="max-w-[1200px] mx-auto px-2 md:px-3">
        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({length: size}).map((_,i)=>(
              <div key={i} className="rounded-2xl overflow-hidden border border-gray-200/60 bg-white">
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
        )}

        {/* Empty state */}
        {isEmpty && (
          <div className="rounded-2xl border bg-white p-8 text-center text-gray-600">
            <div className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-emerald-50 text-emerald-600 mb-2">
              <SearchIcon />
            </div>
            <div className="text-lg font-semibold">No books found</div>
            <div className="text-sm mt-1">Try a different keyword or choose a category.</div>
          </div>
        )}

        {/* Results */}
        {!loading && !isEmpty && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {data.content.map(b => <BookCard key={b.id} book={b} />)}
          </div>
        )}

        {/* Bottom pager (mobile-first) */}
        {!loading && !isEmpty && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outlined"
              className="!rounded-xl"
              onClick={()=> patchParams({ page: String(Math.max(0, page-1)) })}
              disabled={page<=0}
              startIcon={<ArrowBackIosNewRoundedIcon fontSize="inherit" />}
            >
              Prev
            </Button>
            <div className="text-sm text-gray-600">
              Page {page+1} / {Math.max(1, totalPages)}
            </div>
            <Button
              variant="outlined"
              className="!rounded-xl"
              onClick={()=> patchParams({ page: String(Math.min(totalPages-1, page+1)) })}
              disabled={page>=totalPages-1}
              endIcon={<ArrowForwardIosRoundedIcon fontSize="inherit" />}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
