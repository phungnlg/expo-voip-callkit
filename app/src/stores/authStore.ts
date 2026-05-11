import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

type State = {
  token: string | null;
  userId: string | null;
  hydrated: boolean;
  setSession: (token: string, userId: string) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
};

export const useAuth = create<State>((set) => ({
  token: null,
  userId: null,
  hydrated: false,
  setSession: async (token, userId) => {
    await SecureStore.setItemAsync('token', token);
    await SecureStore.setItemAsync('userId', userId);
    set({ token, userId });
  },
  signOut: async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('userId');
    set({ token: null, userId: null });
  },
  hydrate: async () => {
    const token = await SecureStore.getItemAsync('token');
    const userId = await SecureStore.getItemAsync('userId');
    set({ token, userId, hydrated: true });
  },
}));
