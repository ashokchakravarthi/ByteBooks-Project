// src/components/SideBar.jsx
import React from 'react';
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider, Avatar, Box
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import HomeIcon from '@mui/icons-material/Home';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { isAdmin, isExpired } from '../utils/jwt';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

export default function SideBar({
  open,
  onClose,
  topOffsetMobile = 64,    // NEW: override from AdminShell to 64
  topOffsetDesktop = 80,   // NEW: override from AdminShell to 0
  drawerWidth = 300        // NEW: so AdminShell can match padding
}){
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { token, user } = useSelector(s=>s.auth);
  const showAdmin = token && !isExpired(token) && isAdmin(token);

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  // Close first, then navigate (prevents route + slide race)
  const go = (path)=>{
    onClose?.();
    const delay = 160;
    setTimeout(() => navigate(path), delay);
  };

  const nav = [
    { to: '/', icon: <HomeIcon/>, label: 'Home', match: (p)=> p === '/' },
    { to: '/search', icon: <SearchIcon/>, label: 'Search', match: (p)=> p.startsWith('/search') },
    { to: '/library', icon: <LocalLibraryIcon/>, label: 'Library', match: (p)=> p.startsWith('/library') },
    { to: '/wishlist', icon: <FavoriteBorderIcon/>, label: 'Wishlist', match: (p)=> p.startsWith('/wishlist') },
    { to: '/cart', icon: <ShoppingCartOutlinedIcon/>, label: 'Cart', match: (p)=> p.startsWith('/cart') },
  ];

  const APPBAR_TOP_MOBILE  = topOffsetMobile;
  const APPBAR_TOP_DESKTOP = topOffsetDesktop;

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      variant={isDesktop ? 'persistent' : 'temporary'}
      transitionDuration={160}
      ModalProps={{ keepMounted: true }}
      hideBackdrop={isDesktop}
      SlideProps={{ timeout: 160, easing: { enter: 'cubic-bezier(.2,.8,.2,1)', exit: 'cubic-bezier(.4,0,.2,1)' } }}
      PaperProps={{
        sx:(t)=>({
          width: drawerWidth,
          background: `
            linear-gradient(135deg,
              rgba(16,185,129,0.18),
              rgba(20,184,166,0.18) 45%,
              rgba(6,182,212,0.18)
            )
          `,
          backdropFilter: 'saturate(160%) blur(10px)',
          WebkitBackdropFilter: 'saturate(160%) blur(10px)',
          borderRight: '1px solid rgba(16,185,129,0.28)',
          boxShadow: '0 10px 30px rgba(16,185,129,0.15)',
          color: 'rgba(15,23,42,0.9)',
          overflow: 'hidden',

          position: 'fixed',
          top: { xs: APPBAR_TOP_MOBILE, md: APPBAR_TOP_DESKTOP },
          left: 0,
          height: {
            xs: `calc(100vh - ${APPBAR_TOP_MOBILE}px)`,
            md: `calc(100vh - ${APPBAR_TOP_DESKTOP}px)`,
          },
          zIndex: t.zIndex.appBar - 1,

          willChange: 'transform',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          contain: 'layout style paint',

          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.40), rgba(255,255,255,0.06) 55%, rgba(255,255,255,0))',
            pointerEvents: 'none'
          }
        })
      }}
    >
      {/* Header / profile */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 2 }}>
        <div className="flex items-center gap-2.5">
          <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(16,185,129,0.15)', color: '#065f46' }}>
            {user?.email?.[0]?.toUpperCase()||'U'}
          </Avatar>
          <div className="flex-1">
            <div className="font-semibold leading-tight">{user?.email || 'Welcome'}</div>
            <div className="text-xs" style={{color:'rgba(15,23,42,0.7)'}}>
              {user ? 'Happy reading!' : 'Sign in to sync your library'}
            </div>
          </div>
        </div>
      </Box>

      <Divider sx={{ borderColor: 'rgba(16,185,129,0.25)' }} />

      {/* Browse */}
      <Box sx={{ px: 2.5, pt: 2, pb: 1, fontSize: 12, color: 'rgba(15,23,42,0.7)', textTransform: 'uppercase', letterSpacing: .6 }}>
        Browse
      </Box>
      <List sx={{ px: 1 }}>
        {nav.map(item => {
          const selected = item.match(pathname);
          return (
            <ListItemButton
              key={item.to}
              onClick={()=>go(item.to)}
              selected={selected}
              disableRipple
              sx={{
                mx: .5, mb: .5, borderRadius: 2,
                transition: 'transform .15s ease, background-color .2s ease, box-shadow .2s ease',
                color: selected ? '#065f46' : 'rgba(15,23,42,0.9)',
                '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 },
                '&:active': { transform: 'scale(0.98)' },
                '&:hover': {
                  backgroundColor: 'rgba(16,185,129,0.12)',
                  boxShadow: 'inset 0 0 0 1px rgba(16,185,129,0.18)'
                },
                '&.Mui-selected': {
                  background:
                    'linear-gradient(135deg, rgba(16,185,129,0.20), rgba(20,184,166,0.20))',
                  boxShadow: 'inset 0 0 0 1px rgba(16,185,129,0.28)'
                }
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>

      {showAdmin && (
        <>
          <Divider sx={{ my: 1, borderColor: 'rgba(16,185,129,0.25)' }} />
          <Box sx={{ px: 2.5, pt: 1.5, pb: 1, fontSize: 12, color: 'rgba(15,23,42,0.7)', textTransform: 'uppercase', letterSpacing: .6 }}>
            Admin
          </Box>
          <List sx={{ px: 1 }}>
            <ListItemButton
              onClick={()=>go('/admin')}
              selected={pathname.startsWith('/admin')}
              disableRipple
              sx={{
                mx: .5, mb: .5, borderRadius: 2,
                color: pathname.startsWith('/admin') ? '#065f46' : 'rgba(15,23,42,0.9)',
                '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 },
                '&:active': { transform: 'scale(0.98)' },
                '&:hover': {
                  backgroundColor: 'rgba(16,185,129,0.12)',
                  boxShadow: 'inset 0 0 0 1px rgba(16,185,129,0.18)'
                },
                '&.Mui-selected': {
                  background:
                    'linear-gradient(135deg, rgba(16,185,129,0.20), rgba(20,184,166,0.20))',
                  boxShadow: 'inset 0 0 0 1px rgba(16,185,129,0.28)'
                }
              }}
            >
              <ListItemIcon><ShieldOutlinedIcon/></ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItemButton>
          </List>
        </>
      )}

      <Divider sx={{ mt: 'auto', borderColor: 'rgba(16,185,129,0.25)' }} />
      <Box sx={{ px: 2.5, py: 1.5, fontSize: 12, color: 'rgba(15,23,42,0.7)' }}>
        © {new Date().getFullYear()} ByteBooks
      </Box>
    </Drawer>
  );
}
