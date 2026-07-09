import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '@/stores/authStore';

// Reset store before each test
beforeEach(() => {
  useAuthStore.setState({
    token: null,
    refreshToken: null,
    user: null,
    isGuest: false,
    isLoading: false,
    error: null,
  });
  if (typeof window !== 'undefined') {
    localStorage.clear();
  }
});

describe('authStore', () => {
  it('starts with no token and not guest', () => {
    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.isGuest).toBe(false);
    expect(state.isLoading).toBe(false);
  });

  it('setToken saves token and clears guest', () => {
    useAuthStore.getState().setToken('test-token', 'refresh-token');
    const state = useAuthStore.getState();
    expect(state.token).toBe('test-token');
    expect(state.refreshToken).toBe('refresh-token');
    expect(state.isGuest).toBe(false);
  });

  it('guestLogin clears token and sets guest', () => {
    useAuthStore.getState().setToken('test-token');
    useAuthStore.getState().guestLogin();
    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.isGuest).toBe(true);
  });

  it('logout clears everything', async () => {
    useAuthStore.getState().setToken('test-token', 'refresh');
    await useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isGuest).toBe(false);
  });
});
