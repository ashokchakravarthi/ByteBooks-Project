import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

const tokenFromStorage = localStorage.getItem('token');
const userFromStorage = localStorage.getItem('user');

export const login = createAsyncThunk('auth/login', async (payload) => {
  const { data } = await api.post('/api/auth/login', payload);
  return data;
});

export const register = createAsyncThunk('auth/register', async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: tokenFromStorage || null,
    user: userFromStorage ? JSON.parse(userFromStorage) : null,
    status: 'idle',
    error: null,
  },
  reducers: {
    logout(state){
      state.token = null; state.user = null;
      localStorage.removeItem('token'); localStorage.removeItem('user');
    },
    setUser(state, action){ state.user = action.payload; localStorage.setItem('user', JSON.stringify(action.payload)); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (s)=>{s.status='loading'; s.error=null;})
      .addCase(login.fulfilled, (s, {payload})=>{
        s.status='succeeded'; s.token=payload.token; s.user={ id: payload.userId, email: payload.email };
        localStorage.setItem('token', payload.token);
        localStorage.setItem('user', JSON.stringify(s.user));
      })
      .addCase(login.rejected, (s, a)=>{s.status='failed'; s.error=a.error?.message;})
      .addCase(register.fulfilled, (s, {payload})=>{
        s.token=payload.token; s.user={ id: payload.userId, email: payload.email };
        localStorage.setItem('token', payload.token);
        localStorage.setItem('user', JSON.stringify(s.user));
      });
  }
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;