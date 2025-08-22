import React from 'react';
import {
  AppBar, Toolbar, IconButton, Badge, Avatar, Menu, MenuItem,
  InputBase, Box, Tooltip
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import LoginIcon from '@mui/icons-material/Login';
import SearchIcon from '@mui/icons-material/Search';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { isAdmin, isExpired } from '../utils/jwt';

// ——— Styled bits (tuned for dark/green bar)
const SearchWrap = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: 999,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': { backgroundColor: alpha(theme.palette.common.white, 0.25) },
  transition: 'background-color 120ms ease',
  width: '100%',
  [theme.breakpoints.up('sm')]: { width: 'auto', minWidth: 380 },
}));
const SearchIconBox = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 1.5),
  height: '100%', position: 'absolute', pointerEvents: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}));
const SearchInput = styled(InputBase)(({ theme }) => ({
  color: '#fff',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1.1, 1.5, 1.1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    width: '100%',
    '::placeholder': { color: alpha('#fff', 0.85), opacity: 1 },
  },
}));

export default function NavBar({ onMenu }){
  const { token, user } = useSelector(s=>s.auth);
  const cartCount = useSelector(s=>s.cart.items.length);
  const wishCount = useSelector(s=>s.wishlist.ids.length);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const [q, setQ] = React.useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  const showAdmin = token && !isExpired(token) && isAdmin(token);

  const goSearch = (e)=>{
    e.preventDefault();
    if(q.trim()) {
      navigate(`/search?q=${encodeURIComponent(q.trim())}`);
      setMobileSearchOpen(false);
    }
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          // Emerald → Teal glass gradient
          background: 'linear-gradient(90deg, rgba(16,185,129,0.88), rgba(20,184,166,0.88))',
          backdropFilter: 'saturate(160%) blur(12px)',
          WebkitBackdropFilter: 'saturate(160%) blur(12px)',
          color: '#fff',
          borderBottom: '1px solid rgba(255,255,255,0.18)',
          boxShadow: '0 6px 24px rgba(16,185,129,0.25)',
        }}
      >
        <Toolbar className="max-w-7xl w-full mx-auto">
          <IconButton size="large" edge="start" onClick={onMenu} sx={{ mr: 1.5 }} color="inherit" aria-label="Open menu">
            <MenuIcon />
          </IconButton>

          <div
            onClick={()=>navigate('/')}
            className="font-extrabold text-lg tracking-tight cursor-pointer select-none"
            title="Home"
          >
            ByteBooks
          </div>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop search */}
          <Box component="form" onSubmit={goSearch} sx={{ display: { xs: 'none', md: 'block' } }}>
            <SearchWrap>
              <SearchIconBox><SearchIcon fontSize="small" sx={{ color: alpha('#fff', 0.9) }} /></SearchIconBox>
              <SearchInput
                placeholder="Search books, authors…"
                value={q}
                onChange={e=>setQ(e.target.value)}
                inputProps={{ 'aria-label': 'search-books' }}
              />
            </SearchWrap>
          </Box>

          {/* Mobile search trigger */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, ml: 1 }}>
            <Tooltip title="Search">
              <IconButton onClick={()=>setMobileSearchOpen(true)} color="inherit" aria-label="Search">
                <SearchIcon />
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, ml: 1.5 }}>
            <Tooltip title="Wishlist">
              <IconButton onClick={()=>navigate('/wishlist')} color="inherit" aria-label="Wishlist">
                <Badge badgeContent={wishCount} color="secondary"><FavoriteBorderIcon /></Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title="Cart">
              <IconButton onClick={()=>navigate('/cart')} color="inherit" aria-label="Cart">
                <Badge badgeContent={cartCount} color="secondary"><ShoppingCartOutlinedIcon /></Badge>
              </IconButton>
            </Tooltip>

            {!token ? (
              <Tooltip title="Login">
                <IconButton onClick={()=>navigate('/login')} color="inherit" aria-label="Login">
                  <LoginIcon/>
                </IconButton>
              </Tooltip>
            ) : (
              <>
                <IconButton onClick={(e)=>setAnchorEl(e.currentTarget)} color="inherit" aria-label="Account menu">
                  <Avatar
                    sx={{
                      width: 32, height: 32,
                      bgcolor: 'rgba(255,255,255,0.22)', color: '#fff',
                      fontSize: 14, fontWeight: 700,
                    }}
                  >
                    {user?.email?.[0]?.toUpperCase()||'U'}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={()=>setAnchorEl(null)}
                  PaperProps={{
                    elevation: 2,
                    sx: {
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: 'rgba(255,255,255,0.95)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(0,0,0,0.06)',
                    }
                  }}
                >
                  <MenuItem disabled>{user?.email}</MenuItem>
                  <MenuItem onClick={()=>{navigate('/library'); setAnchorEl(null);}}>My Library</MenuItem>
                  {showAdmin && <MenuItem onClick={()=>{navigate('/admin'); setAnchorEl(null);}}>Admin</MenuItem>}
                  <MenuItem
                    onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href='/'; }}
                  >
                    Logout
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile search sheet (keeps green theme) */}
      {mobileSearchOpen && (
        <div className="fixed inset-x-0 top-[64px] z-[1200] md:hidden">
          <div
            className="mx-3 rounded-2xl border shadow-[0_12px_30px_rgba(0,0,0,0.18)]"
            style={{
              background: 'linear-gradient(90deg, rgba(16,185,129,0.95), rgba(20,184,166,0.95))',
              backdropFilter: 'blur(10px)',
              borderColor: 'rgba(255,255,255,0.22)',
            }}
          >
            <form onSubmit={goSearch} className="flex items-center px-3 py-2">
              <SearchIcon className="mr-2" style={{ color: 'rgba(255,255,255,0.92)' }} />
              <input
                autoFocus
                className="flex-1 bg-transparent outline-none py-2 text-white placeholder-white/80"
                placeholder="Search books, authors…"
                value={q}
                onChange={e=>setQ(e.target.value)}
              />
              <IconButton onClick={()=>setMobileSearchOpen(false)} size="small" aria-label="Close search" sx={{ color: 'white' }}>
                <CloseRoundedIcon />
              </IconButton>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
