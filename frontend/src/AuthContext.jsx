import { createContext, useContext, useEffect, useState } from 'react';
import { api, refresh, setAccessToken } from './api';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // on page load, restore the login using the refresh cookie
  useEffect(() => {
    (async () => {
      try {
        if (await refresh()) setUser(await api('/me'));
      } catch {
        // server unreachable: stay logged out
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function login(values) {
    const { accessToken } = await api('/login', { method: 'POST', body: { ...values, deviceType: 'web' } });
    setAccessToken(accessToken);
    setUser(await api('/me'));
  }

  async function logout() {
    await api('/logout', { method: 'POST' }).catch(() => {});
    setAccessToken(null);
    setUser(null);
  }

  if (loading) return <p className="p-6 text-center">Loading…</p>;
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}