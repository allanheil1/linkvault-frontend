"use client";

import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createApiClient, RequestOptions } from "@/lib/apiClient";
import { queryClient } from "@/lib/queryClient";
import { User } from "@/lib/openapi/types";
import { fetchMe, loginRequest, logoutRequest, refreshAccessToken } from "./api";

const ACCESS_KEY = "linkvault_access_token";

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetcher: <T>(path: string, options?: RequestOptions) => Promise<T>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem(ACCESS_KEY) : null,
  );
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(() => accessToken === null);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setHydrated(true);
    if (typeof window !== "undefined") {
      localStorage.removeItem(ACCESS_KEY);
    }
    queryClient.clear();
  }, []);

  const refresh = useCallback(async () => {
    const newToken = await refreshAccessToken();
    if (newToken) {
      setAccessToken(newToken);
      if (typeof window !== "undefined") {
        localStorage.setItem(ACCESS_KEY, newToken);
      }
    }
    return newToken;
  }, []);

  const apiClient = useMemo(
    () =>
      createApiClient({
        getAccessToken: () => accessToken,
        refreshToken: refresh,
        onUnauthorized: clearSession,
      }),
    [accessToken, refresh, clearSession],
  );

  const fetcher = useCallback(<T,>(path: string, options?: RequestOptions) => apiClient.request<T>(path, options), [apiClient]);

  useEffect(() => {
    if (!accessToken) return;
    fetchMe(accessToken)
      .then((me) => setUser(me))
      .catch(() => clearSession())
      .finally(() => setHydrated(true));
  }, [accessToken, clearSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginRequest(email, password);
      setAccessToken(result.accessToken);
      setUser(result.user);
      setHydrated(true);
      if (typeof window !== "undefined") {
        localStorage.setItem(ACCESS_KEY, result.accessToken);
      }
      queryClient.clear();
    },
    [],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, accessToken, hydrated, login, logout, fetcher }),
    [user, accessToken, hydrated, login, logout, fetcher],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function useRequireAuth() {
  const { user, hydrated } = useAuth();
  return { isAuthenticated: !!user, hydrated };
}
