/**
 * PaymentForm.js — Formulaire de remboursement
 * Saisie du montant à rembourser avec validation :
 *   - Montant > 0
 *   - Montant ≤ solde restant (remainingBalance)
 * Implémentation complète à l'ÉTAPE 5.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useMessage } from '../context/MessageContext';

/**
 * Formate un montant en devise GNF.
 * @param {number} amount
 * @returns {string}
 */
const formatGNF = (amount) => {
  if (!amount || isNaN(Number(amount))) return '0 GNF';
  return (
    Number(amount)
      .toLocaleString('fr-FR', { maximumFractionDigits: 0 })
      .replace(/\s/g, '\u202F') + ' GNF'
  );
};

/**
 * PaymentForm
 * @param {Object} loan - Le prêt à rembourser (depuis Redux store)
 * @param {Function} onSubmit - Callback avec { id, amount }
 * @param {boolean} loading - Désactive le bouton si true
 * @param {Function} onCancel - Ferme le formulaire
 */
export default function PaymentForm({ loan, onSubmit, loading = false, onCancel }) {
  const { theme } = useTheme();
  const { showMessage } = useMessage();
  const styles = makeStyles(theme);

  const [amount, setAmount] = useState('');

  const remainingBalance = loan?.remainingBalance ?? 0;
  const amountNum = parseFloat(amount) || 0;

  // ─── Validation ──────────────────────────────────────────────────────────
  const validate = useCallback(() => {
    if (!amount || amountNum <= 0) {
      showMessage('Montant invalide', 'Le montant doit être supérieur à 0 GNF.', 'warning');
      return false;
    }
    // Règle métier : on ne peut pas rembourser plus que le solde restant
    if (amountNum > remainingBalance) {
      showMessage(
        'Montant excessif',
        `Le remboursement (${formatGNF(amountNum)}) dépasse le solde restant (${formatGNF(remainingBalance)}).`,
        'warning'
      );
      return false;
    }
    return true;
  }, [amount, amountNum, remainingBalance, showMessage]);

  // ─── Soumission ──────────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    if (!validate()) return;
    onSubmit && onSubmit({
      id: loan?._id || loan?.id,
      amount: parseFloat(amountNum.toFixed(2)),
    });
  }, [validate, onSubmit, loan, amountNum]);

  // Rembourser la totalité en un clic
  const handleRepayAll = useCallback(() => {
    setAmount(String(remainingBalance));
  }, [remainingBalance]);

  if (!loan) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        {/* ── En-tête ─────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.title}>💸 Remboursement</Text>
          <Text style={styles.borrowerName}>{loan.borrower}</Text>
        </View>

        {/* ── Info solde ──────────────────────────────────────── */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Solde restant dû</Text>
          <Text style={styles.balanceValue}>{formatGNF(remainingBalance)}</Text>
          <TouchableOpacity
            style={styles.repayAllButton}
            onPress={handleRepayAll}
            activeOpacity={0.8}
          >
            <Text style={styles.repayAllText}>Tout rembourser</Text>
          </TouchableOpacity>
        </View>

        {/* ── Saisie du montant ──────────────────────────────── */}
        <View style={styles.field}>
          <Text style={styles.label}>Montant à rembourser (GNF) *</Text>
          <TextInput
            style={[
              styles.input,
              amountNum > remainingBalance && styles.inputError,
            ]}
            placeholder="Ex: 250000"
            placeholderTextColor={theme.textMuted}
            value={amount}
            onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))}
            keyboardType="numeric"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />
          {amountNum > 0 && (
            <Text
              style={[
                styles.hint,
                amountNum > remainingBalance
                  ? styles.hintError
                  : styles.hintOk,
              ]}
            >
              {amountNum > remainingBalance
                ? `⚠️ Dépasse le solde (${formatGNF(remainingBalance)})`
                : `✓ ${formatGNF(amountNum)}`}
            </Text>
          )}
        </View>

        {/* ── Actions ──────────────────────────────────────────── */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              (loading || amountNum <= 0 || amountNum > remainingBalance) &&
                styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading || amountNum <= 0 || amountNum > remainingBalance}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Confirmer</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    container: {
      padding: 20,
      backgroundColor: theme.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    },
    // ── Header ────────────────────────────────────────
    header: {
      marginBottom: 20,
    },
    title: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 4,
    },
    borrowerName: {
      fontSize: 15,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    // ── Balance Card ──────────────────────────────────
    balanceCard: {
      backgroundColor: theme.dangerLight,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.danger + '30',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    balanceLabel: {
      fontSize: 12,
      color: theme.danger,
      fontWeight: '600',
      marginBottom: 4,
    },
    balanceValue: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.danger,
    },
    repayAllButton: {
      backgroundColor: theme.danger,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
    },
    repayAllText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700',
    },
    // ── Field ─────────────────────────────────────────
    field: {
      marginBottom: 24,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    inputError: {
      borderColor: theme.danger,
    },
    hint: {
      fontSize: 13,
      marginTop: 6,
      fontWeight: '600',
    },
    hintOk: {
      color: theme.success,
    },
    hintError: {
      color: theme.danger,
    },
    // ── Actions ───────────────────────────────────────
    actions: {
      gap: 10,
    },
    submitButton: {
      backgroundColor: theme.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    submitButtonDisabled: {
      backgroundColor: theme.textMuted,
      shadowOpacity: 0,
      elevation: 0,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    cancelButton: {
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    cancelButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.textSecondary,
    },
  });
