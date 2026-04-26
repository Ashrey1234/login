import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext();
const SESSION_STORAGE_KEY = 'formflow-session';

function getStoredSession() {
  if (typeof window === 'undefined') return null;

  const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!rawSession) return null;

  try {
    return JSON.parse(rawSession);
  } catch {
    return null;
  }
}

function saveStoredSession(session) {
  if (typeof window === 'undefined') return;

  if (!session) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function pickToken(data) {
  return data?.access ?? data?.token ?? data?.key ?? data?.auth_token ?? null;
}

function pickRefreshToken(data) {
  return data?.refresh ?? data?.refresh_token ?? null;
}

function pickUser(data, email, fullName) {
  const apiUser = data?.user ?? data;

  return {
    id: apiUser?.id,
    email: apiUser?.email ?? email?.trim().toLowerCase(),
    fullName:
      apiUser?.fullName ??
      apiUser?.full_name ??
      apiUser?.name ??
      apiUser?.username ??
      fullName?.trim() ??
      '',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const existingSession = getStoredSession();
    if (existingSession) {
      setUser(existingSession.user);
      setSession(existingSession);
    }

    setLoading(false);
  }, []);

  const signUp = async (email, password, fullName) => {
    try {
      await api.register({
        email: email.trim().toLowerCase(),
        password,
        full_name: fullName.trim(),
      });

      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };

  const signIn = async (email, password) => {
    try {
      const data = await api.login({
        email: email.trim().toLowerCase(),
        password,
      });

      const nextSession = {
        token: pickToken(data),
        refreshToken: pickRefreshToken(data),
        user: pickUser(data, email),
      };

      setUser(nextSession.user);
      setSession(nextSession);
      saveStoredSession(nextSession);

      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };

  const signOut = async () => {
    try {
      await api.logout(session?.token);
    } catch {
      // Clear the frontend session even if the backend session is already expired.
    }

    setUser(null);
    setSession(null);
    saveStoredSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
