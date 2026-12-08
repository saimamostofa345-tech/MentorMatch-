import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../../api/endpoints';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('mm_access_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (token) {
        try {
          const res = await authApi.getCurrentUser();
          setUser(res.data);
        } catch (err) {
          console.error('Session expired or invalid', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('mm_access_token', res.data.access);
    if (res.data.refresh) {
      localStorage.setItem('mm_refresh_token', res.data.refresh);
    }
    setToken(res.data.access);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    localStorage.setItem('mm_access_token', res.data.access);
    if (res.data.refresh) {
      localStorage.setItem('mm_refresh_token', res.data.refresh);
    }
    setToken(res.data.access);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('mm_access_token');
    localStorage.removeItem('mm_refresh_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

