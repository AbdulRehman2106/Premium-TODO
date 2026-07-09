import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://localhost:8000';

export async function getToken(): Promise<string | null> {
  try { return await SecureStore.getItemAsync('neural_token'); }
  catch { return null; }
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync('neural_token', token);
}

export async function removeToken(): Promise<void> {
  try { await SecureStore.deleteItemAsync('neural_token'); }
  catch {}
}

export async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}

export { BASE_URL };
