// src/components/AppShell.jsx
import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { motion } from 'framer-motion';
import NavBar from './NavBar';
import SideBar from './SideBar';

export default function AppShell({ children }) {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  // keep in sync with SideBar width
  const DRAWER_WIDTH = 300;

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar onMenu={() => setOpen(true)} />

      {/* Sidebar */}
      <SideBar open={open} onClose={() => setOpen(false)} />

      {/* Content reflows: margin-left on desktop, no movement on mobile */}
      <motion.main
        className="relative pt-16 md:pt-20"
        style={{ overflowX: 'hidden' }}
        animate={{ marginLeft: open && isDesktop ? DRAWER_WIDTH : 0 }}  // ← here
        transition={{ type: 'tween', duration: 0.22, ease: 'easeInOut' }}
      >
        <div className="max-w-7xl mx-auto px-3 md:px-4">
          {children}
        </div>
      </motion.main>
    </div>
  );
}
