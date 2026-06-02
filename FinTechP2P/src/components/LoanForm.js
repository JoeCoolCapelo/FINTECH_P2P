/**
 * LoanForm.js — Formulaire de création de prêt
 * Champs : emprunteur, montant GNF, taux %, échéance.
 * Formule : totalAvecIntérêts = principal + (principal × taux / 100)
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
  ScrollView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useMessage } from '../context/MessageContext';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

/**
 * Formate un nombre en devise GNF.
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
 * LoanForm
 * @param {Function} onSubmit - Appelé avec les données validées du prêt
 * @param {boolean} loading - Affiche un spinner si true
 * @param {Function} onCancel - Ferme le formulaire
 */
export default function LoanForm({ onSubmit, loading = false, onCancel }) {
  const { theme, isDark } = useTheme();
  const { showMessage } = useMessage();
  const styles = makeStyles(theme);

  // ─── State du formulaire ─────────────────────────────────────────────────
  const [borrower, setBorrower] = useState('');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ─── Calcul du total avec intérêts (en temps réel) ──────────────────────
  const principalNum = parseFloat(principal) || 0;
  const rateNum = parseFloat(rate) || 0;
  // Formule financière : totalAvecIntérêts = principal + (principal × taux / 100)
  const totalWithInterest = parseFloat(
    (principalNum + (principalNum * rateNum) / 100).toFixed(2)
  );

  const validate = useCallback(() => {
    if (!borrower.trim()) {
      showMessage('Erreur', "Veuillez entrer le nom de l'emprunteur.", 'warning');
      return false;
    }
    if (!principal || principalNum <= 0) {
      showMessage('Erreur', 'Le montant doit être supérieur à 0 GNF.', 'warning');
      return false;
    }
    if (!rate || rateNum < 0) {
      showMessage('Erreur', "Le taux d'intérêt doit être ≥ 0%.", 'warning');
      return false;
    }
    if (!dueDate) {
      showMessage('Erreur', "Veuillez choisir une date d'échéance.", 'warning');
      return false;
    }
    return true;
  }, [borrower, principal, principalNum, rate, rateNum, dueDate, showMessage]);

  // ─── Soumission ──────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (loading) return; // Empêcher la double soumission
    if (!validate()) return;

    // Date object → ISO string
    const dueDateISO = dueDate.toISOString();

    const loanData = {
      borrower: borrower.trim(),
      principal: principalNum,
      rate: rateNum,
      dueDate: dueDateISO,
      // remainingBalance initialisé côté serveur = totalWithInterest
    };

    if (onSubmit) await onSubmit(loanData);
  }, [validate, borrower, principalNum, rateNum, dueDate, onSubmit, loading]);

  // ─── Réinitialisation ────────────────────────────────────────────────────
  const handleReset = () => {
    setBorrower('');
    setPrincipal('');
    setRate('');
    setDueDate(new Date());
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ maxHeight: '90%' }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Nouveau prêt</Text>
          <Text style={styles.subtitle}>Tous les montants en Franc Guinéen (GNF)</Text>

          {/* ── Emprunteur ─────────────────────────────────────── */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Ionicons name="person-outline" size={16} color={theme.text} style={styles.labelIcon} />
              <Text style={styles.label}>Emprunteur *</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Nom et prénom"
              placeholderTextColor={theme.textMuted}
              value={borrower}
              onChangeText={setBorrower}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          {/* ── Montant principal ──────────────────────────────── */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Ionicons name="cash-outline" size={16} color={theme.text} style={styles.labelIcon} />
              <Text style={styles.label}>Montant principal (GNF) *</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Ex: 1500000"
              placeholderTextColor={theme.textMuted}
              value={principal}
              onChangeText={(v) => setPrincipal(v.replace(/[^0-9.]/g, ''))}
              keyboardType="numeric"
              returnKeyType="next"
            />
            {principalNum > 0 && (
              <Text style={styles.hint}>{formatGNF(principalNum)}</Text>
            )}
          </View>

          {/* ── Taux d'intérêt ──────────────────────────────────── */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Ionicons name="stats-chart-outline" size={16} color={theme.text} style={styles.labelIcon} />
              <Text style={styles.label}>Taux d'intérêt (%) *</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Ex: 5"
              placeholderTextColor={theme.textMuted}
              value={rate}
              onChangeText={(v) => setRate(v.replace(/[^0-9.]/g, ''))}
              keyboardType="numeric"
              returnKeyType="next"
            />
          </View>

          {/* ── Échéance ────────────────────────────────────────── */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Ionicons name="calendar-outline" size={16} color={theme.text} style={styles.labelIcon} />
              <Text style={styles.label}>Date d'échéance *</Text>
            </View>
            <TouchableOpacity
              style={[styles.input, { justifyContent: 'center' }]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Text style={{ color: theme.text, fontSize: 15, fontFamily: 'Poppins_500Medium' }}>
                {dueDate.toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <View style={{ marginTop: 10, backgroundColor: theme.surface, borderRadius: 12, overflow: 'hidden' }}>
                <DateTimePicker
                  value={dueDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  minimumDate={new Date()}
                  textColor={theme.text}
                  themeVariant={isDark ? "dark" : "light"}
                  onChange={(event, selectedDate) => {
                    if (Platform.OS === 'android') setShowDatePicker(false);
                    if (selectedDate) setDueDate(selectedDate);
                  }}
                />
              </View>
            )}
            
            {Platform.OS === 'ios' && showDatePicker && (
              <TouchableOpacity
                style={styles.iosPickerDoneButton}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.iosPickerDoneText}>Valider la date</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Récapitulatif calculé ──────────────────────────── */}
          {principalNum > 0 && (
            <View style={styles.summary}>
              <View style={styles.labelRow}>
                <Ionicons name="list-outline" size={16} color={theme.primary} style={styles.labelIcon} />
                <Text style={styles.summaryTitle}>Récapitulatif</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Principal :</Text>
                <Text style={styles.summaryValue}>{formatGNF(principalNum)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Intérêts ({rateNum}%) :</Text>
                <Text style={styles.summaryValue}>
                  {formatGNF(parseFloat(((principalNum * rateNum) / 100).toFixed(2)))}
                </Text>
              </View>
              <View style={[styles.summaryRow, styles.summaryTotal]}>
                <Text style={styles.summaryTotalLabel}>Total à rembourser :</Text>
                <Text style={styles.summaryTotalValue}>
                  {formatGNF(totalWithInterest)}
                </Text>
              </View>
            </View>
          )}

          {/* ── Actions ────────────────────────────────────────── */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                  <Text style={styles.submitButtonText}>Créer le prêt</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel || handleReset}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    container: {
      padding: 20,
    },
    title: {
      fontSize: 22,
      fontFamily: 'Poppins_800ExtraBold',
      color: theme.text,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 13,
      fontFamily: 'Poppins_500Medium',
      color: theme.textSecondary,
      marginBottom: 24,
    },
    // ── Champs ────────────────────────────────────────
    field: {
      marginBottom: 18,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    labelIcon: {
      marginRight: 6,
    },
    label: {
      fontSize: 13,
      fontFamily: 'Poppins_700Bold',
      color: theme.text,
    },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      fontFamily: 'Poppins_500Medium',
      color: theme.text,
    },
    hint: {
      fontSize: 12,
      color: theme.primary,
      marginTop: 6,
      fontFamily: 'Poppins_600SemiBold',
    },
    // ── Récapitulatif ─────────────────────────────────
    summary: {
      backgroundColor: theme.primaryLight,
      borderRadius: 14,
      padding: 16,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    summaryTitle: {
      fontSize: 14,
      fontFamily: 'Poppins_700Bold',
      color: theme.primary,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    summaryLabel: {
      fontSize: 13,
      fontFamily: 'Poppins_500Medium',
      color: theme.textSecondary,
    },
    summaryValue: {
      fontSize: 13,
      fontFamily: 'Poppins_600SemiBold',
      color: theme.text,
    },
    summaryTotal: {
      borderTopWidth: 1,
      borderTopColor: theme.primary + '30',
      paddingTop: 10,
      marginTop: 6,
      marginBottom: 0,
    },
    summaryTotalLabel: {
      fontSize: 14,
      fontFamily: 'Poppins_700Bold',
      color: theme.text,
    },
    summaryTotalValue: {
      fontSize: 14,
      fontFamily: 'Poppins_800ExtraBold',
      color: theme.primary,
    },
    // ── Actions ───────────────────────────────────────
    actions: {
      gap: 12,
    },
    submitButton: {
      flexDirection: 'row',
      backgroundColor: theme.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: 'Poppins_700Bold',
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
      fontFamily: 'Poppins_600SemiBold',
      color: theme.textSecondary,
    },
    iosPickerDoneButton: {
      backgroundColor: theme.primaryLight,
      padding: 10,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 8,
    },
    iosPickerDoneText: {
      color: theme.primary,
      fontFamily: 'Poppins_700Bold',
      fontSize: 14,
    },
  });
