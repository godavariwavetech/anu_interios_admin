import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, type SessionUser } from '../constants/api';
import { registerForPush, resetPushRegistration } from '../constants/push';

const STORAGE_KEY = 'anu.session';

interface AuthState {
  user: SessionUser | null;
  /** True until the persisted session has been read from storage. */
  loading: boolean;
  login: (number: string, pwd: string) => Promise<SessionUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore a saved session on cold start.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved: SessionUser = JSON.parse(raw);
          setUser(saved);
          registerForPush(saved.id); // refresh token for the restored session
        }
      } catch {
        // ignore corrupt/missing session
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      async login(number, pwd) {
        const session = await api.login(number.trim(), pwd);
        setUser(session);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        registerForPush(session.id); // fire-and-forget; no-ops in Expo Go
        return session;
      },
      async logout() {
        setUser(null);
        await AsyncStorage.removeItem(STORAGE_KEY);
        await resetPushRegistration();
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
