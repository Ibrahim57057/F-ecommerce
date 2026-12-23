import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { endpoints, hasSessionHint } from '../api/client';

const AuthContext = createContext(null);

/**
 * Authentication state — session lives in httpOnly cookies.
 * On mount, calls /auth/me (cookies sent automatically); a 401 triggers
 * a silent refresh-token rotation inside the API client first.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    // no session hint cookie → definitely logged out, skip the API call
    if (!hasSessionHint()) {
      setStatus('ready');
      return;
    }
    endpoints
      .me()
      .then((json) => setUser(json.data.user))
      .catch(() => setUser(null))
      .finally(() => setStatus('ready'));
  }, []);

  const login = useCallback(async (email, password, code) => {
    const json = await endpoints.login({ email, password, code });
    if (json.requires2FA) return json; // caller must collect the TOTP code
    setUser(json.data.user);
    setStatus('ready');
    return json;
  }, []);

  const login2fa = useCallback(async (twoFactorToken, code) => {
    const json = await endpoints.login2fa({ twoFactorToken, code });
    setUser(json.data.user);
    setStatus('ready');
    return json;
  }, []);

  const signup = useCallback(async ({ name, email, password, passwordConfirm, phone }) => {
    const json = await endpoints.signup({ name, email, password, passwordConfirm, phone });
    setUser(json.data.user);
    setStatus('ready');
    return json.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await endpoints.logout();
    } catch {
      // cookie may already be gone — clear local state regardless
    }
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const json = await endpoints.me();
    setUser(json.data.user);
    return json.data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: !!user,
      isAdmin: user?.role === 'admin',
      authLoading: status === 'loading',
      login,
      login2fa,
      signup,
      logout,
      refreshUser,
    }),
    [user, status, login, login2fa, signup, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
