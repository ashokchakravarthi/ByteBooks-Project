

import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { isAdmin, isExpired } from '../utils/jwt';


export default function AdminRoute({ children }){
  const stored = useSelector(s => s.auth.token) || localStorage.getItem('token');
  const loc = useLocation();

  if (!stored) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (isExpired(stored)) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }
  if (!isAdmin(stored)) return <Navigate to="/" replace />;
  return children;
}



