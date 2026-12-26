import { create } from 'zustand';
import { api, bindAuth } from './api';
import { clearSession, loadSession, saveSession } from './storage';

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  hydrated: false,
  hydrate: async () => {
    const session = await loadSession();
    set({
      user: session.user,
      accessToken: session.accessToken,
      hydrated: true,
    });
    if (session.accessToken) {
      try {
        const { data } = await api.get('/auth/me');
        set({ user: data.data });
        await saveSession(data.data, session.accessToken);
      } catch {
        await get().logoutLocal();
      }
    }
  },
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { user, accessToken } = data.data;
    set({ user, accessToken });
    await saveSession(user, accessToken);
    return user;
  },
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    const { user, accessToken } = data.data;
    set({ user, accessToken });
    await saveSession(user, accessToken);
    return user;
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Local logout still proceeds if the network call fails.
    }
    await get().logoutLocal();
  },
  logoutLocal: async () => {
    set({ user: null, accessToken: null });
    await clearSession();
  },
}));

bindAuth({
  tokenGetter: () => useAuthStore.getState().accessToken,
  unauthorizedHandler: () => {
    useAuthStore.getState().logoutLocal();
  },
});
