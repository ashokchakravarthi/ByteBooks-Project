import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

// Load all reviews for a book
export const loadReviews = createAsyncThunk('reviews/load', async (bookId)=>{
  const { data } = await api.get(`/api/reviews/book/${bookId}`);
  return { bookId, items: data };
});

// Add a review (backend restricts 1 per user per book)
export const addReview = createAsyncThunk('reviews/add', async ({ bookId, rating, comment }, { rejectWithValue })=>{
  try{
    // backend expects query params (not JSON body)
    const { data } = await api.post(`/api/reviews/book/${bookId}`, null, { params: { rating, comment } });
    return { bookId, item: data };
  }catch(err){
    const msg = err?.response?.data?.message || err?.response?.data || err.message || 'Failed to add review';
    return rejectWithValue({ bookId, error: msg });
  }
});

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState: { byBook: {} }, // { [bookId]: { items: [], status, error, posting } }
  reducers: {},
  extraReducers: (b)=>{
    b.addCase(loadReviews.pending, (s, { meta })=>{
      const id = meta.arg;
      s.byBook[id] = s.byBook[id] || { items: [] };
      s.byBook[id].status='loading'; s.byBook[id].error=null;
    });
    b.addCase(loadReviews.fulfilled, (s, { payload })=>{
      s.byBook[payload.bookId] = { items: payload.items || [], status:'succeeded', error:null };
    });
    b.addCase(loadReviews.rejected, (s, { meta, error })=>{
      const id = meta.arg;
      s.byBook[id] = s.byBook[id] || { items: [] };
      s.byBook[id].status='failed'; s.byBook[id].error = error.message;
    });

    b.addCase(addReview.pending, (s, { meta })=>{
      const { bookId } = meta.arg;
      s.byBook[bookId] = s.byBook[bookId] || { items: [] };
      s.byBook[bookId].posting = true; s.byBook[bookId].error=null;
    });
    b.addCase(addReview.fulfilled, (s, { payload })=>{
      const { bookId, item } = payload;
      const bucket = s.byBook[bookId] || { items: [] };
      // prevent duplicates by userId (1 review per user)
      bucket.items = [...(bucket.items||[]).filter(r=>r.userId !== item.userId), item];
      bucket.posting = false; bucket.error=null;
      s.byBook[bookId] = bucket;
    });
    b.addCase(addReview.rejected, (s, { payload, meta })=>{
      const bookId = payload?.bookId || meta.arg.bookId;
      s.byBook[bookId] = s.byBook[bookId] || { items: [] };
      s.byBook[bookId].posting = false; s.byBook[bookId].error = payload?.error || 'Failed to add review';
    });
  }
});

export default reviewsSlice.reducer;
