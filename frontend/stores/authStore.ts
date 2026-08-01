import { create } from "zustand";
import { API_URL } from "@/lib/config";

const API_URL_DIRECT = API_URL; // used for non-401-safe calls (login/register where 401 is expected)

interface User {
  id?: number | string;
  email: string;
  name?: string;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isGuest: boolean;
  isLoading: boolean;
  error: string | null;
  setToken: (token: string | null, refreshToken?: string | null) => void;
  fetchMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  guestLogin: () => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<boolean>;
}

/**
 * Decode JWT payload without a library — just base64-decode the second segment.
 * Returns null if invalid/expired.
 */
function decodeJwt(token: string): { exp?: number } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload) return true;
  if (payload.exp && payload.exp * 1000 < Date.now()) return true;
  return false;
}

function getInitialToken(): string | null {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return null;
  const stored = localStorage.getItem("neural_token");
  if (!stored) return null;
  if (isTokenExpired(stored)) {
    localStorage.removeItem("neural_token");
    return null;
  }
  return stored;
}

function getInitialRefreshToken(): string | null {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return null;
  return localStorage.getItem("neural_refresh_token");
}

function getInitialUser(): User | null {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem("neural_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getInitialGuest(): boolean {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return false;
  const guest = localStorage.getItem("neural_guest") === "true";
  // If there's a valid token, guest is false regardless of localStorage
  const token = localStorage.getItem("neural_token");
  if (token && !isTokenExpired(token)) return false;
  return guest;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  token: getInitialToken(),
  refreshToken: getInitialRefreshToken(),
  user: getInitialUser(),
  isGuest: getInitialGuest(),
  isLoading: false,
  error: null,

  setToken: (token, refreshToken) => {
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("neural_token", token);
        localStorage.removeItem("neural_guest");
      } else {
        localStorage.removeItem("neural_token");
      }
      if (refreshToken !== undefined) {
        if (refreshToken) {
          localStorage.setItem("neural_refresh_token", refreshToken);
        } else {
          localStorage.removeItem("neural_refresh_token");
        }
      }
    }
    set({ token, refreshToken: refreshToken !== undefined ? refreshToken : get().refreshToken, isGuest: false });
    // Token changed — (re)fetch user profile so WS/user-dependent UI can rely on user.id
    if (token) get().fetchMe();
  },

  /** Fetch the authenticated user profile from /auth/me and persist it. */
  fetchMe: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const response = await fetch(`${API_URL_DIRECT}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const me = await response.json();
        if (typeof window !== "undefined") {
          localStorage.setItem("neural_user", JSON.stringify(me));
        }
        set({ user: { id: me.id, email: me.email, name: me.full_name || me.username || undefined } });
      }
    } catch {
      // Non-fatal — profile refresh is best-effort
    }
  },

  guestLogin: () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("neural_guest", "true");
      localStorage.removeItem("neural_token");
      localStorage.removeItem("neural_refresh_token");
      localStorage.removeItem("neural_user");
    }
    set({ token: null, refreshToken: null, user: null, isGuest: true });
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${API_URL_DIRECT}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Login failed");
      }

      const data = await response.json();

      if (typeof window !== "undefined") {
        localStorage.setItem("neural_token", data.access_token);
        if (data.refresh_token) {
          localStorage.setItem("neural_refresh_token", data.refresh_token);
        }
        localStorage.removeItem("neural_guest");
        localStorage.removeItem("neural_user");
      }
      set({ token: data.access_token, refreshToken: data.refresh_token || null, user: { email }, isGuest: false, isLoading: false });
      await get().fetchMe();
      return true;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error), isLoading: false });
      return false;
    }
  },

  register: async (email, password, name) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_URL_DIRECT}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, full_name: name }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Registration failed");
      }

      const loginSuccess = await get().login(email, password);
      return loginSuccess;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error), isLoading: false });
      return false;
    }
  },

  refreshAuth: async () => {
    const { refreshToken } = get();
    if (!refreshToken) return false;
    try {
      const response = await fetch(`${API_URL_DIRECT}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) {
        await get().logout();
        return false;
      }
      const data = await response.json();
      if (typeof window !== "undefined") {
        localStorage.setItem("neural_token", data.access_token);
        localStorage.setItem("neural_refresh_token", data.refresh_token);
      }
      set({ token: data.access_token, refreshToken: data.refresh_token });
      return true;
    } catch {
      await get().logout();
      return false;
    }
  },

  logout: async () => {
    const { token } = get();
    // Attempt to blacklist token on server (fire-and-forget)
    if (token) {
      try {
        await fetch(`${API_URL_DIRECT}/auth/logout`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      } catch {
        // Server unreachable — local logout still happens
      }
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("neural_token");
      localStorage.removeItem("neural_refresh_token");
      localStorage.removeItem("neural_guest");
      localStorage.removeItem("neural_user");
    }
    set({ token: null, refreshToken: null, user: null, isGuest: false });
  },
}));
