import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminRoute({ children }) {
  const { currentUser, userRole } = useAuth();

  if (!currentUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const isAdminEmail = currentUser.email && currentUser.email.toLowerCase().includes('admin');
  const isRoleAdmin = userRole === 'admin' || isAdminEmail || localStorage.getItem(`role_${currentUser.uid}`) === 'admin';

  if (!isRoleAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
