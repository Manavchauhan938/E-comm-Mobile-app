import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const GUEST_KEY = 'ecomm_guest_id';
const USER_KEY = 'ecomm_user';
const TOKEN_KEY = 'ecomm_access_token';

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `guest-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function getGuestId() {
  let id = await AsyncStorage.getItem(GUEST_KEY);
  if (!id || id.length < 8) {
    id = createId().replace(/-/g, '').slice(0, 32);
    await AsyncStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

export async function saveSession(user, accessToken) {
  await SecureStore.setItemAsync(TOKEN_KEY, accessToken || '');
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user || null));
}

export async function loadSession() {
  const accessToken = (await SecureStore.getItemAsync(TOKEN_KEY)) || null;
  const raw = await AsyncStorage.getItem(USER_KEY);
  let user = null;
  try {
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }
  return { user, accessToken: accessToken || null };
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}
