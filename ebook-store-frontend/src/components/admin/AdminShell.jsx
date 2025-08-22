// src/components/admin/AdminShell.jsx
import React, { useEffect, useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import MenuIcon from '@mui/icons-material/Menu';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';

import SideBar from '../SideBar';

const DRAWER_WIDTH = 300;  // must match SideBar's drawerWidth
const TOP_MOBILE = 64;

export default function AdminShell(){
  const [open, setOpen] = useState(false);

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  // Lock body scroll only when mobile drawer is open
  useEffect(() => {
    const { body } = document;
    if (open && !isDesktop) {
      const prev = body.style.overflow;
      body.style.overflow = 'hidden';
      return () => { body.style.overflow = prev; };
    }
  }, [open, isDesktop]);

  const links = [
    { to: '/admin',       label: 'Overview', icon: <DashboardCustomizeIcon fontSize="small" /> },
    { to: '/admin/books', label: 'Books',    icon: <LibraryBooksIcon fontSize="small" /> },
    { to: '/admin/users', label: 'Users',    icon: <PeopleAltIcon fontSize="small" /> },
    { to: '/admin/orders',label: 'Orders',   icon: <SellOutlinedIcon fontSize="small" /> }
  ];

  const HeaderNav = () => (
    <nav className="hidden md:flex items-center gap-1.5 relative z-10">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.to === '/admin'}
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition
             ${isActive
                ? 'bg-white/20 text-white ring-1 ring-white/40'
                : 'bg-white/10 hover:bg-white/20 text-white/90'}`
          }
        >
          {l.icon}
          <span className="font-medium">{l.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile top bar (no back button) */}
      <div className="md:hidden sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
        <div className="px-3 py-2 flex items-center justify-between" style={{ height: TOP_MOBILE }}>
          <button
            className="inline-flex items-center justify-center rounded-xl p-2 hover:bg-slate-100"
            onClick={() => setOpen(true)}
            aria-label="Open admin menu"
          >
            <MenuIcon />
          </button>
          <div className="text-base font-extrabold">Admin</div>
          <div style={{ width: 40 }} /> {/* spacer to balance layout */}
        </div>
      </div>

      {/* Sidebar (manual toggle on all breakpoints) */}
      <SideBar
        open={open}
        onClose={() => setOpen(false)}
        topOffsetMobile={TOP_MOBILE}
        topOffsetDesktop={0}
        drawerWidth={DRAWER_WIDTH}
      />

      {/* Main content — only pad right when the sidebar is actually open on desktop */}
      <div
        className="mx-auto px-3 md:px-6 py-4 md:py-6"
        style={{ paddingLeft: isDesktop && open ? DRAWER_WIDTH : 0 }}
      >
        {/* Page header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white mb-4">
          {/* decorative blobs must not block clicks */}
          <div className="absolute -top-10 -left-10 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="px-5 py-6 flex items-center justify-between gap-3 relative z-10">
            {/* Left: toggle + title (desktop can open/close the sidebar) */}
            <div className="flex items-center gap-2">
              <button
                className="hidden md:inline-flex items-center justify-center rounded-xl p-2 bg-white/15 hover:bg-white/25 transition"
                onClick={() => setOpen(o => !o)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                title={open ? 'Close menu' : 'Open menu'}
              >
                <MenuIcon htmlColor="#fff" />
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight">Admin Dashboard</h1>
                <p className="text-white/90 text-sm">Manage books, users, and orders.</p>
              </div>
            </div>

            {/* Right: inline nav pills */}
            <HeaderNav />
          </div>
        </div>

        {/* Routed content */}
        <div className="rounded-2xl">
          <Outlet/>
        </div>
      </div>
    </div>
  );
}
