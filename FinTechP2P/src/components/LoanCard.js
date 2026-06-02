/**
 * LoanCard.js — Composant carte de prêt
 * Affiche les informations d'un prêt individuel.
 * Implémentation complète à l'ÉTAPE 5.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

/**
 * Formate un montant en devise GNF.
 * @param {number} amount
 * @returns {string} ex : "1 500 000 GNF"
 */
const formatGNF = (amount) => {
  return (
    Number(amount)
      .toLocaleString('fr-FR', { maximumFractionDigits: 0 })
      .replace(/\s/g, '\u202F') + ' GNF'
  );
};

/**
 * LoanCard
 * @param {Object} loan - Objet prêt depuis Redux store
 * @param {Function} onRepay - Callback pour déclencher un remboursement
 * @param {Function} onDelete - Callback pour supprimer le prêt
 */
export default function LoanCard({ loan, onRepay, onDelete }) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  if (!loan) return null;

  const {
    borrower = 'N/A',
    principal = 0,
    rate = 0,
    remainingBalance = 0,
    dueDate,
  } = loan;

  // Calcul du total avec intérêts : principal + (principal × taux / 100)
  const totalWithInterest = parseFloat(
    (principal + (principal * rate) / 100).toFixed(2)
  );

  const isFullyRepaid = remainingBalance <= 0;

  // Pourcentage de remboursement pour la barre de progression
  const repaidPercent = totalWithInterest > 0
    ? Math.min(100, ((totalWithInterest - remainingBalance) / totalWithInterest) * 100)
    : 100;

  return (
    <View style={[styles.card, isFullyRepaid && styles.cardRepaid]}>
      {/* ── En-tête ─────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {String(borrower).charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.borrowerName} numberOfLines={1}>
            {borrower}
          </Text>
          <Text style={styles.loanMeta}>
            Taux : {rate}% · Échéance : {dueDate ? new Date(dueDate).toLocaleDateString('fr-FR') : 'N/D'}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: isFullyRepaid
                ? theme.success + '25'
                : theme.warning + '25',
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: isFullyRepaid ? theme.success : theme.warning },
            ]}
          >
            {isFullyRepaid ? 'Soldé' : 'Actif'}
          </Text>
        </View>
      </View>

      {/* ── Montants ────────────────────────────────────── */}
      <View style={styles.amounts}>
        <View style={styles.amountItem}>
          <Text style={styles.amountLabel}>Principal</Text>
          <Text style={styles.amountValue}>{formatGNF(principal)}</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.amountItem}>
          <Text style={styles.amountLabel}>Total dû</Text>
          <Text style={styles.amountValue}>{formatGNF(totalWithInterest)}</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.amountItem}>
          <Text style={styles.amountLabel}>Restant</Text>
          <Text
            style={[
              styles.amountValue,
              { color: isFullyRepaid ? theme.success : theme.danger },
            ]}
          >
            {formatGNF(remainingBalance)}
          </Text>
        </View>
      </View>

      {/* ── Barre de progression ────────────────────────── */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${repaidPercent}%`,
                backgroundColor: isFullyRepaid ? theme.success : theme.primary,
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {repaidPercent.toFixed(0)}% remboursé
        </Text>
      </View>

      {/* ── Actions ─────────────────────────────────────── */}
      {!isFullyRepaid && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.repayButton}
            onPress={() => onRepay && onRepay(loan)}
            activeOpacity={0.8}
          >
            <Ionicons name="cash-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.repayButtonText}>Rembourser</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete && onDelete(loan._id || loan.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={20} color={theme.danger} />
          </TouchableOpacity>
        </View>
      )}

      {isFullyRepaid && (
        <TouchableOpacity
          style={styles.deleteSoldedButton}
          onPress={() => onDelete && onDelete(loan._id || loan.id)}
          activeOpacity={0.8}
        >
          <Text style={styles.deleteSoldedText}>Archiver ce prêt</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.card,
      borderRadius: 18,
      padding: 16,
      marginBottom: 12,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cardRepaid: {
      borderColor: theme.success + '50',
      borderWidth: 1.5,
    },
    // ── Header ────────────────────────────────────────
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: theme.primaryLight,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    avatarText: {
      fontSize: 20,
      fontFamily: 'Poppins_800ExtraBold',
      color: theme.primary,
    },
    headerInfo: {
      flex: 1,
    },
    borrowerName: {
      fontSize: 16,
      fontFamily: 'Poppins_700Bold',
      color: theme.text,
    },
    loanMeta: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
      fontFamily: 'Poppins_400Regular',
    },
    badge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: 'Poppins_700Bold',
    },
    // ── Amounts ───────────────────────────────────────
    amounts: {
      flexDirection: 'row',
      backgroundColor: theme.separator,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
    },
    amountItem: {
      flex: 1,
      alignItems: 'center',
    },
    separator: {
      width: 1,
      backgroundColor: theme.border,
      marginHorizontal: 6,
    },
    amountLabel: {
      fontSize: 10,
      color: theme.textMuted,
      fontFamily: 'Poppins_600SemiBold',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 4,
    },
    amountValue: {
      fontSize: 12,
      fontFamily: 'Poppins_700Bold',
      color: theme.text,
    },
    // ── Progress Bar ──────────────────────────────────
    progressContainer: {
      marginBottom: 12,
    },
    progressBar: {
      height: 6,
      backgroundColor: theme.border,
      borderRadius: 3,
      overflow: 'hidden',
      marginBottom: 4,
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },
    progressText: {
      fontSize: 11,
      color: theme.textSecondary,
      fontFamily: 'Poppins_500Medium',
    },
    // ── Actions ───────────────────────────────────────
    actions: {
      flexDirection: 'row',
      gap: 8,
    },
    repayButton: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      backgroundColor: theme.primary,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 4,
    },
    repayButtonText: {
      color: '#FFFFFF',
      fontFamily: 'Poppins_700Bold',
      fontSize: 14,
    },
    deleteButton: {
      width: 48,
      backgroundColor: theme.dangerLight,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.danger + '30',
    },
    deleteSoldedButton: {
      borderRadius: 12,
      paddingVertical: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    deleteSoldedText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontFamily: 'Poppins_500Medium',
    },
  });
