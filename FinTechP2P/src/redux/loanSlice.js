/**
 * loanSlice.js — Redux Toolkit Slice
 * Gestion globale des prêts P2P : state, reducers synchrones et thunks async.
 *
 * State shape :
 * {
 *   loans: Loan[],
 *   statistics: { totalLoaned, totalPaid, activeLoans },
 *   loading: boolean,
 *   error: string | null,
 * }
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Calcule les KPIs à partir de la liste des prêts.
 * @param {Array} loans
 * @returns {{ totalLoaned: number, totalPaid: number, activeLoans: number }}
 */
const computeStatistics = (loans) => {
  return loans.reduce(
    (acc, loan) => {
      // Montant total avec intérêts
      const totalWithInterest = parseFloat(
        (loan.principal + (loan.principal * loan.rate) / 100).toFixed(2)
      );

      acc.totalLoaned += loan.principal;

      // Montant déjà remboursé = total avec intérêts - solde restant
      const paid = parseFloat(
        (totalWithInterest - loan.remainingBalance).toFixed(2)
      );
      acc.totalPaid += paid;

      // Prêt actif = solde restant > 0
      if (loan.remainingBalance > 0) acc.activeLoans += 1;

      return acc;
    },
    { totalLoaned: 0, totalPaid: 0, activeLoans: 0 }
  );
};

// ─── Thunks asynchrones ─────────────────────────────────────────────────────

/**
 * fetchLoans — GET /api/loans
 * Récupère la liste des prêts de l'utilisateur connecté.
 */
export const fetchLoans = createAsyncThunk(
  'loans/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/loans');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/**
 * createLoan — POST /api/loans
 * Crée un nouveau prêt avec les données du formulaire.
 * @param {{ borrower, principal, rate, dueDate }} loanData
 */
export const createLoan = createAsyncThunk(
  'loans/create',
  async (loanData, { rejectWithValue }) => {
    try {
      const response = await api.post('/loans', loanData);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/**
 * repayLoanAPI — POST /api/loans/:id/repay
 * Enregistre un remboursement partiel ou total.
 * @param {{ id: string, amount: number }} payload
 */
export const repayLoanAPI = createAsyncThunk(
  'loans/repay',
  async ({ id, amount }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/loans/${id}/repay`, { amount });
      return response.data; // Prêt mis à jour
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/**
 * deleteLoanAPI — DELETE /api/loans/:id
 * Supprime un prêt (seulement si remboursé ou annulé).
 * @param {string} id
 */
export const deleteLoanAPI = createAsyncThunk(
  'loans/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/loans/${id}`);
      return id; // Retourne l'id pour le retirer du state
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// ─── Slice ──────────────────────────────────────────────────────────────────

const loanSlice = createSlice({
  name: 'loans',
  initialState: {
    loans: [],
    statistics: {
      totalLoaned: 0,
      totalPaid: 0,
      activeLoans: 0,
    },
    loading: false,
    error: null,
  },

  // ── Reducers synchrones ──────────────────────────────────────────────────
  reducers: {
    /**
     * addLoan — ajoute un prêt localement (optimistic update ou offline).
     */
    addLoan: (state, action) => {
      state.loans.push(action.payload);
      state.statistics = computeStatistics(state.loans);
    },

    /**
     * repayLoan — met à jour le solde restant d'un prêt localement.
     * @param {{ id, amount }} action.payload
     */
    repayLoan: (state, action) => {
      const { id, amount } = action.payload;
      const loan = state.loans.find((l) => l._id === id || l.id === id);
      if (loan) {
        // Validation : on ne peut pas rembourser plus que le solde restant
        const newBalance = parseFloat(
          (loan.remainingBalance - amount).toFixed(2)
        );
        loan.remainingBalance = Math.max(0, newBalance);
      }
      state.statistics = computeStatistics(state.loans);
    },

    /**
     * deleteLoan — retire un prêt du state local.
     * @param {string} action.payload — id du prêt
     */
    deleteLoan: (state, action) => {
      state.loans = state.loans.filter(
        (l) => l._id !== action.payload && l.id !== action.payload
      );
      state.statistics = computeStatistics(state.loans);
    },

    /**
     * clearError — réinitialise le message d'erreur.
     */
    clearError: (state) => {
      state.error = null;
    },
  },

  // ── Reducers asynchrones (extraReducers) ─────────────────────────────────
  extraReducers: (builder) => {
    // ── fetchLoans ──────────────────────────────────────────────────────────
    builder
      .addCase(fetchLoans.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLoans.fulfilled, (state, action) => {
        state.loading = false;
        state.loans = action.payload;
        state.statistics = computeStatistics(action.payload);
      })
      .addCase(fetchLoans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ── createLoan ──────────────────────────────────────────────────────────
    builder
      .addCase(createLoan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createLoan.fulfilled, (state, action) => {
        state.loading = false;
        state.loans.unshift(action.payload); // Nouveau prêt en tête de liste
        state.statistics = computeStatistics(state.loans);
      })
      .addCase(createLoan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ── repayLoanAPI ────────────────────────────────────────────────────────
    builder
      .addCase(repayLoanAPI.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(repayLoanAPI.fulfilled, (state, action) => {
        state.loading = false;
        // Remplace le prêt mis à jour par la réponse serveur
        const updated = action.payload;
        const index = state.loans.findIndex(
          (l) => l._id === updated._id || l.id === updated._id
        );
        if (index !== -1) {
          state.loans[index] = updated;
        }
        state.statistics = computeStatistics(state.loans);
      })
      .addCase(repayLoanAPI.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ── deleteLoanAPI ───────────────────────────────────────────────────────
    builder
      .addCase(deleteLoanAPI.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteLoanAPI.fulfilled, (state, action) => {
        state.loading = false;
        state.loans = state.loans.filter(
          (l) => l._id !== action.payload && l.id !== action.payload
        );
        state.statistics = computeStatistics(state.loans);
      })
      .addCase(deleteLoanAPI.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// ─── Exports ────────────────────────────────────────────────────────────────

export const { addLoan, repayLoan, deleteLoan, clearError } = loanSlice.actions;

// Sélecteurs
export const selectLoans = (state) => state.loans.loans;
export const selectStatistics = (state) => state.loans.statistics;
export const selectLoansLoading = (state) => state.loans.loading;
export const selectLoansError = (state) => state.loans.error;

export default loanSlice.reducer;
