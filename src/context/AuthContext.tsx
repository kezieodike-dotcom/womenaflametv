import React, { createContext, useContext, useEffect, useState } from "react";

/**
 * Real backend auth. Accounts, saved items and listening history live on the
 * server (see authStore.ts) and are keyed to an httpOnly session cookie set at
 * login. This context mirrors that state for the UI and keeps optimistic local
 * copies so the interface stays responsive.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  interests: string[];
  isAdmin: boolean;
}

interface SavedItem {
  id: string;
  type: "audio" | "written" | "ebook";
  title: string;
  minister: string;
}

interface HistoryItem {
  id: string;
  title: string;
  minister: string;
  at: string;
}

interface AuthContextValue {
  user: User | null;
  saved: SavedItem[];
  history: HistoryItem[];
  isAuthOpen: boolean;
  authLoading: boolean;
  authError: string | null;
  openAuth: () => void;
  closeAuth: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, interests: string[]) => Promise<boolean>;
  signOut: () => void;
  toggleSaved: (item: SavedItem) => void;
  isSaved: (id: string) => boolean;
  addHistory: (item: Omit<HistoryItem, "at">) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function api(path: string, body?: unknown): Promise<Response> {
  return fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Restore session from the cookie on first load.
  useEffect(() => {
    let active = true;
    api("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        setUser(d.user);
        setSaved(d.saved || []);
        setHistory(d.history || []);
      })
      .catch(() => {})
      .finally(() => active && setAuthLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const openAuth = () => {
    setAuthError(null);
    setIsAuthOpen(true);
  };
  const closeAuth = () => {
    setAuthError(null);
    setIsAuthOpen(false);
  };

  const applySession = (d: { user: User; saved?: SavedItem[]; history?: HistoryItem[] }) => {
    setUser(d.user);
    setSaved(d.saved || []);
    setHistory(d.history || []);
    setIsAuthOpen(false);
    setAuthError(null);
  };

  const submit = async (path: string, body: unknown): Promise<boolean> => {
    setAuthError(null);
    try {
      const res = await api(path, body);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || "Something went wrong. Please try again.");
        return false;
      }
      applySession(data);
      return true;
    } catch {
      setAuthError("Could not reach the server. Please try again.");
      return false;
    }
  };

  const login = (email: string, password: string) => submit("/api/auth/login", { email, password });

  const register = (name: string, email: string, password: string, interests: string[]) =>
    submit("/api/auth/register", { name, email, password, interests });

  const signOut = () => {
    api("/api/auth/logout", {}).catch(() => {});
    setUser(null);
    setSaved([]);
    setHistory([]);
  };

  const toggleSaved = (item: SavedItem) => {
    if (!user) return;
    // Optimistic update, reconciled with the server's authoritative list.
    setSaved((prev) =>
      prev.some((s) => s.id === item.id) ? prev.filter((s) => s.id !== item.id) : [item, ...prev]
    );
    api("/api/me/saved", { item })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSaved(d.saved))
      .catch(() => {});
  };

  const isSaved = (id: string) => saved.some((s) => s.id === id);

  const addHistory = (item: Omit<HistoryItem, "at">) => {
    if (!user) return;
    setHistory((prev) => [{ ...item, at: new Date().toISOString() }, ...prev.filter((h) => h.id !== item.id)].slice(0, 30));
    api("/api/me/history", { item })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setHistory(d.history))
      .catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        saved,
        history,
        isAuthOpen,
        authLoading,
        authError,
        openAuth,
        closeAuth,
        login,
        register,
        signOut,
        toggleSaved,
        isSaved,
        addHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
