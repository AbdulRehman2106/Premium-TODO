import { API_URL } from "./config";

/**
 * Wraps fetch with automatic Authorization header injection
 * and 401 → logout + redirect handling.
 */
export async function apiFetch(path: string, options: RequestInit = {}) {
  // Dynamic import to avoid circular deps at module level
  const { useAuthStore } = await import("@/stores/authStore");

  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  // Only set Content-Type if body is present and not FormData (let browser set it)
  if (!headers["Content-Type"] && options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    await useAuthStore.getState().logout();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  return res;
}
