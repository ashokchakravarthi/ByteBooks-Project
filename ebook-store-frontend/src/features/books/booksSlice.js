import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

export const searchBooks = createAsyncThunk('books/search', async ({q, page=0, size=12, sort='title'})=>{
  const {data} = await api.get('/api/books/search', { params: { q, page, size, sort } });
  return data;
});

export const fetchBooks = createAsyncThunk('books/fetch', async ({page=0, size=12, sort='title'})=>{
  const {data} = await api.get('/api/books', { params: { page, size, sort } });
  return data;
});

export const fetchBook = createAsyncThunk('books/fetchOne', async (id)=>{
  const {data} = await api.get(`/api/books/${id}`);
  return data;
});

const slice = createSlice({
  name:'books',
  initialState: { list: {content:[], totalPages:0}, current:null, status:'idle' },
  reducers: {},
  extraReducers: (b)=>{
    b.addCase(fetchBooks.fulfilled, (s,{payload})=>{ s.list = payload; })
     .addCase(searchBooks.fulfilled, (s,{payload})=>{ s.list = payload; })
     .addCase(fetchBook.fulfilled, (s,{payload})=>{ s.current = payload; });
  }
});
export default slice.reducer;