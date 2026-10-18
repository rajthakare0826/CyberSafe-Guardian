/**
 * AdminAuthContext.jsx
 * Manages admin authentication state across the application.
 * Token is stored in sessionStorage (cleared on tab close).
 * Session is verified with the backend on mount.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  adminLoginApi,
  adminLogoutApi,
  verifyAdminSessionApi,
} from '../services/api';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children, setActivePage }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [isVerifying, setIsVerifying] = useState(true);

  // Verify existing session on mount
  useEffect(() => {
    async function restore() {
      try {
        const data = await verifyAdminSessionApi();
        if (data && data.authenticated) {
          setIsAdmin(true);
          setAdminUser({ username: data.username || 'admin' });
        }
      } catch {
        // No valid session — stay logged out
      } finally {
        setIsVerifying(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(async (username, password) => {
    const data = await adminLoginApi(username, password);
    setIsAdmin(true);
    setAdminUser({ username: data.username || username });
    if (setActivePage) setActivePage('admin-dashboard');
    return data;
  }, [setActivePage]);

  const logout = useCallback(async () => {
    try {
      await adminLogoutApi();
    } finally {
      setIsAdmin(false);
      setAdminUser(null);
      if (setActivePage) setActivePage('dashboard');
    }
  }, [setActivePage]);

  return (
    <AdminAuthContext.Provider value={{ isAdmin, adminUser, login, logout, isVerifying }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
