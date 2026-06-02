/**
 * store.js — Redux Store
 * Configuration du store global avec Redux Toolkit.
 * Intègre le loanSlice et est prêt pour les extensions futures.
 */

import { configureStore } from '@reduxjs/toolkit';
import loanReducer from './loanSlice';

const store = configureStore({
  reducer: {
    // Slice des prêts — gestion de toute la logique P2P
    loans: loanReducer,
  },

  // Middleware par défaut de Redux Toolkit (inclut redux-thunk)
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Désactive la vérification de sérialisation pour les objets Date
      serializableCheck: {
        ignoredActions: ['loans/create/fulfilled', 'loans/fetchAll/fulfilled'],
        ignoredPaths: ['loans.loans'],
      },
    }),

  // Activer les DevTools uniquement en développement
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
