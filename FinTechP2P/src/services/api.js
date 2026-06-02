import axios from 'axios';
import { useUserStore } from '../zustand/userStore';

const BASE_URL = 'http://192.168.1.136:3000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Intercepteur de requête pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    // Récupérer le token depuis l'état Zustand sans hook React
    const token = useUserStore.getState().token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponse pour gérer les erreurs et la déconnexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // Token invalide ou expiré
      if (status === 401) {
        console.warn('[API] Non autorisé (401) - Déconnexion');
        useUserStore.getState().logout();
      }
      
      return Promise.reject(
        new Error(data?.message || `Erreur serveur (${status})`)
      );
    } else if (error.request) {
      return Promise.reject(
        new Error(
          'Impossible de contacter le serveur. Vérifiez votre connexion réseau et l\'adresse IP du backend.'
        )
      );
    }
    return Promise.reject(error);
  }
);

export default api;
