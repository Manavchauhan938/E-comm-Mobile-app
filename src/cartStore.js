import { create } from 'zustand';
import { api } from './api';
import { getGuestId } from './storage';

export const useCartStore = create((set, get) => ({
  cart: null,
  guestId: null,
  loading: false,
  init: async () => {
    const guestId = await getGuestId();
    set({ guestId });
    await get().fetchCart();
  },
  fetchCart: async () => {
    set({ loading: true });
    try {
      const guestId = get().guestId || (await getGuestId());
      const { data } = await api.get('/cart', { params: { guestId } });
      set({ cart: data.data, guestId });
      return data.data;
    } finally {
      set({ loading: false });
    }
  },
  addItem: async (productId, quantity = 1) => {
    const guestId = get().guestId || (await getGuestId());
    const { data } = await api.post('/cart/items', { productId, quantity, guestId });
    set({ cart: data.data, guestId });
    return data.data;
  },
  updateItem: async (itemId, quantity) => {
    const guestId = get().guestId;
    const { data } = await api.patch(`/cart/items/${itemId}`, { quantity, guestId });
    set({ cart: data.data });
    return data.data;
  },
  removeItem: async (itemId) => {
    const guestId = get().guestId;
    const { data } = await api.delete(`/cart/items/${itemId}`, { params: { guestId } });
    set({ cart: data.data });
    return data.data;
  },
}));
