import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('bb_token');
    const username = localStorage.getItem('bb_username');
    const userId = localStorage.getItem('bb_userId');
    if (token && username && userId) {
      setUser({ token, username, userId });
    }
    setLoading(false);
  }, []);

  async function login(username, password) {
    const data = await api.login(username, password);
    localStorage.setItem('bb_token', data.token);
    localStorage.setItem('bb_username', data.username);
    localStorage.setItem('bb_userId', data.userId);
    setUser({ token: data.token, username: data.username, userId: data.userId });
    return data;
  }

  async function register(username, password) {
    const data = await api.register(username, password);
    localStorage.setItem('bb_token', data.token);
    localStorage.setItem('bb_username', data.username);
    localStorage.setItem('bb_userId', data.userId);
    setUser({ token: data.token, username: data.username, userId: data.userId });
    return data;
  }

  function logout() {
    localStorage.removeItem('bb_token');
    localStorage.removeItem('bb_username');
    localStorage.removeItem('bb_userId');
    localStorage.removeItem('bb_sessionId');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
