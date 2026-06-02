import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'FINTECH_P2P_JWT_TOKEN';
const USER_KEY = 'FINTECH_P2P_USER_DATA';
const PHOTO_KEY = 'FINTECH_P2P_USER_PHOTO';

export const useUserStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoadingAuth: true,
  photoUri: null, // Photo de profil locale

  // ─── Initialisation (au lancement de l'app) ─────────────────────────────
  initAuth: async () => {
    try {
      let storedToken = null;
      let storedUser = null;
      let storedPhoto = null;

      if (Platform.OS === 'web') {
        storedToken = localStorage.getItem(TOKEN_KEY);
        storedUser = localStorage.getItem(USER_KEY);
        storedPhoto = localStorage.getItem(PHOTO_KEY);
      } else {
        storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
        storedUser = await SecureStore.getItemAsync(USER_KEY);
        storedPhoto = await SecureStore.getItemAsync(PHOTO_KEY);
      }

      if (storedToken && storedUser) {
        set({
          token: storedToken,
          user: JSON.parse(storedUser),
          photoUri: storedPhoto || null,
          isAuthenticated: true,
          isLoadingAuth: false,
        });
      } else {
        set({ isLoadingAuth: false });
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du token:', error);
      set({ isLoadingAuth: false });
    }
  },

  // ─── Login ──────────────────────────────────────────────────────────────
  login: async ({ user, token }) => {
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du token:', error);
    } finally {
      // Toujours connecter l'utilisateur, même si la sauvegarde échoue (ex: navigateur web restrictif)
      set({ user, token, isAuthenticated: true });
    }
  },

  // ─── Logout ─────────────────────────────────────────────────────────────
  logout: async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du token:', error);
    } finally {
      // On garde la photo même après déconnexion
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  // ─── Mise à jour photo ───────────────────────────────────────────────────
  updatePhoto: async (uri) => {
    try {
      if (uri) {
        if (Platform.OS === 'web') localStorage.setItem(PHOTO_KEY, uri);
        else await SecureStore.setItemAsync(PHOTO_KEY, uri);
      } else {
        if (Platform.OS === 'web') localStorage.removeItem(PHOTO_KEY);
        else await SecureStore.deleteItemAsync(PHOTO_KEY);
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la photo:', error);
    } finally {
      set({ photoUri: uri });
    }
  },

  // ─── Helpers ────────────────────────────────────────────────────────────
  updateUser: (updatedFields) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updatedFields } : null,
    })),

  setToken: (token) => set({ token }),
}));

