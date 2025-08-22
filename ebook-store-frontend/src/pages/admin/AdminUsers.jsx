// src/pages/admin/AdminUsers.jsx
import React, { useMemo, useState } from 'react';
import {
  TextField, Button, Stack, Alert, Paper, InputAdornment, IconButton,
  Tooltip, Chip, Divider, Box, Snackbar
} from '@mui/material';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { api } from '../../api/client';

export default function AdminUsers(){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState(null); // { ok:boolean, text:string }
  const [saving, setSaving] = useState(false);
  const [snackOpen, setSnackOpen] = useState(false);

  // ── validation helpers ──────────────────────────────────────────────────────
  const emailValid = useMemo(() => {
    if(!email) return false;
    // simple & fast; enough for UI
    return /\S+@\S+\.\S+/.test(email.trim());
  }, [email]);

  const passStrength = useMemo(()=>{
    const pw = password || '';
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0..4
  }, [password]);

  const strengthMeta = useMemo(()=>{
    const map = [
      { label:'Too weak',  color:'#9CA3AF' }, // gray-400
      { label:'Weak',      color:'#EF4444' }, // red-500
      { label:'Fair',      color:'#F59E0B' }, // amber-500
      { label:'Good',      color:'#3B82F6' }, // blue-500
      { label:'Strong',    color:'#10B981' }, // emerald-500
    ];
    return map[passStrength] || map[0];
  }, [passStrength]);

  const canSubmit = name.trim() && emailValid && password.length >= 8 && !saving;

  // ── submit ─────────────────────────────────────────────────────────────────
  const submit = async (e)=>{
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try{
      await api.post('/api/admin/users/create-admin', null, { params: { name, email, password } });
      setMsg({ ok:true, text:'Admin created successfully.' });
      setSnackOpen(true);
      setName(''); setEmail(''); setPassword('');
    }catch(err){
      setMsg({ ok:false, text: err?.response?.data || 'Failed to create admin' });
      setSnackOpen(true);
    }finally{
      setSaving(false);
    }
  };

  const resetForm = ()=>{
    setName(''); setEmail(''); setPassword('');
    setMsg(null);
  };

  return (
    <div>
      {/* Page title */}
      <h1 className="text-2xl font-extrabold mb-4">Admin Users</h1>

      {/* Hero header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white mb-4">
        <div className="absolute -top-10 -left-10 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="px-5 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center">
            <AdminPanelSettingsIcon />
          </div>
          <div className="flex-1">
            <div className="text-lg font-black">Create a new admin</div>
            <div className="text-white/90 text-sm">
              Invite trusted team members. Admins can manage books, users, and orders.
            </div>
          </div>
        </div>
      </div>

      <Paper elevation={0} className="p-5 rounded-2xl border">
        <form onSubmit={submit} noValidate>
          <Stack spacing={2}>
            {/* Inline status */}
            {msg && (
              <Alert
                severity={msg.ok ? 'success' : 'error'}
                icon={msg.ok ? <CheckCircleIcon fontSize="small" /> : <ErrorOutlineIcon fontSize="small" />}
              >
                {msg.text}
              </Alert>
            )}

            {/* Name */}
            <TextField
              label="Full name"
              value={name}
              onChange={e=>setName(e.target.value)}
              required
              fullWidth
              autoComplete="name"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />

            {/* Email */}
            <TextField
              label="Email"
              value={email}
              onChange={e=>setEmail(e.target.value)}
              required
              type="email"
              fullWidth
              autoComplete="email"
              error={!!email && !emailValid}
              helperText={email && !emailValid ? 'Enter a valid email address' : ' '}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />

            {/* Password + strength */}
            <Box>
              <TextField
                label="Password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e=>setPassword(e.target.value)}
                required
                fullWidth
                autoComplete="new-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={()=>setShow(s=>!s)} edge="end" size="small" aria-label="toggle password visibility">
                        {show ? <VisibilityOff/> : <Visibility/>}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
              {/* strength meter */}
              <div className="mt-2 flex items-center justify-between">
                <div className="flex-1 mr-3 h-2 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${(passStrength/4)*100}%`,
                      backgroundColor: strengthMeta.color
                    }}
                  />
                </div>
                <Chip size="small" label={strengthMeta.label} sx={{ color: strengthMeta.color, borderColor: strengthMeta.color }} variant="outlined" />
              </div>
              <div className="mt-2 text-xs text-gray-600 flex items-start gap-1.5">
                <InfoOutlinedIcon fontSize="inherit" />
                <span>Use at least 8 characters with a mix of upper/lowercase letters, numbers, and symbols.</span>
              </div>
            </Box>

            <Divider/>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button type="submit" variant="contained" disabled={!canSubmit} className="!rounded-xl">
                {saving ? 'Creating…' : 'Create Admin'}
              </Button>
              <Tooltip title="Clear all fields">
                <span>
                  <Button variant="text" color="inherit" onClick={resetForm} disabled={saving} className="!rounded-xl">
                    Reset
                  </Button>
                </span>
              </Tooltip>
            </div>
          </Stack>
        </form>
      </Paper>

      {/* Snackbar feedback */}
      <Snackbar
        open={snackOpen}
        autoHideDuration={3500}
        onClose={()=>setSnackOpen(false)}
        anchorOrigin={{ vertical:'bottom', horizontal:'center' }}
      >
        <Alert
          onClose={()=>setSnackOpen(false)}
          severity={msg?.ok ? 'success' : 'error'}
          variant="filled"
          sx={{ width: '100%' }}
          icon={msg?.ok ? <CheckCircleIcon fontSize="small" /> : <ErrorOutlineIcon fontSize="small" />}
        >
          {msg?.text}
        </Alert>
      </Snackbar>
    </div>
  );
}
