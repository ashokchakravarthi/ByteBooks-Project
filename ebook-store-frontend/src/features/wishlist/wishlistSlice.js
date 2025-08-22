import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async ()=>{ const {data}=await api.get('/api/wishlist'); return data; });
export const addWishlist = createAsyncThunk('wishlist/add', async (bookId)=>{ await api.post(`/api/wishlist/${bookId}`); return bookId; });
export const removeWishlist = createAsyncThunk('wishlist/remove', async (bookId)=>{ await api.delete(`/api/wishlist/${bookId}`); return bookId; });

const slice = createSlice({
  name:'wishlist', initialState: { ids: [] }, reducers:{},
  extraReducers: (b)=>{
    b.addCase(fetchWishlist.fulfilled, (s,{payload})=>{ s.ids = payload || []; })
     .addCase(addWishlist.fulfilled, (s,{payload})=>{ if(!s.ids.includes(payload)) s.ids.push(payload); })
     .addCase(removeWishlist.fulfilled, (s,{payload})=>{ s.ids = s.ids.filter(id=>id!==payload); });
  }
});
export default slice.reducer;