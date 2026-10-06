import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { translateMessage } from '../utils/messages';

const AuthContext = createContext(null);
const getMessage = (error, fallback) => translateMessage(error.response?.data?.message, fallback);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('booki_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return undefined;
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data))
      .catch(() => {
        localStorage.removeItem('booki_token');
        setToken(null);
      })
      .finally(() => setLoading(false));
    return undefined;
  }, [token]);

  useEffect(() => {
    const logout = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('booki:logout', logout);
    return () => window.removeEventListener('booki:logout', logout);
  }, []);

  const value = useMemo(() => ({
    token, user, loading, isAuthenticated: Boolean(token && user),
    async login(values) {
      try {
        const { data } = await api.post('/auth/login', values);
        localStorage.setItem('booki_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
      } catch (error) {
        throw new Error(getMessage(error, 'Giriş mümkün olmadı.'));
      }
    },
    async register(values) {
      try {
        const { data } = await api.post('/auth/register', values);
        return data;
      } catch (error) {
        throw new Error(getMessage(error, 'Qeydiyyat mümkün olmadı.'));
      }
    },
    logout() {
      localStorage.removeItem('booki_token');
      setToken(null);
      setUser(null);
    },
    setAuthenticatedUser(nextUser) {
      setUser(nextUser);
    }
  }), [loading, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
