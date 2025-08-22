import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

export const fetchCart = createAsyncThunk('cart/fetch', async ()=>{ const {data}=await api.get('/api/cart'); return data; });
export const addToCart = createAsyncThunk('cart/add', async (payload)=>{ const {data}=await api.post('/api/cart/items', payload); return data; });
export const updateCartItem = createAsyncThunk('cart/update', async (payload)=>{ const {data}=await api.put('/api/cart/items', payload); return data; });
export const removeFromCart = createAsyncThunk('cart/remove', async (bookId)=>{ const {data}=await api.delete(`/api/cart/items/${bookId}`); return data; });
export const clearCart = createAsyncThunk('cart/clear', async ()=>{ await api.delete('/api/cart'); return {items:[], subtotal:0}; });

const slice = createSlice({
  name: 'cart',
  initialState: { items: [], subtotal: 0, status: 'idle' },
  reducers: {},
  extraReducers: (b)=>{
    b.addCase(fetchCart.fulfilled, (s,{payload})=>Object.assign(s,payload))
     .addCase(addToCart.fulfilled, (s,{payload})=>Object.assign(s,payload))
     .addCase(updateCartItem.fulfilled, (s,{payload})=>Object.assign(s,payload))
     .addCase(removeFromCart.fulfilled, (s,{payload})=>Object.assign(s,payload))
     .addCase(clearCart.fulfilled, (s,{payload})=>Object.assign(s,payload));
  }
});
export default slice.reducer;