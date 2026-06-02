/**
 * LoanScreen.js
 * Écran des prêts connecté à Redux. Affiche la liste des prêts,
 * gère la création (Modal LoanForm) et le remboursement (Modal PaymentForm).
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchLoans,
  createLoan,
  repayLoanAPI,
  deleteLoanAPI,
  selectLoans,
  selectLoansLoading,
} from '../redux/loanSlice';
import { Ionicons } from '@expo/vector-icons';
import { useMessage } from '../context/MessageContext';

import LoanCard from '../components/LoanCard';
import LoanForm from '../components/LoanForm';
import PaymentForm from '../components/PaymentForm';

export default function LoanScreen({ navigation }) {
  const { theme, isDark } = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();
  const loans = useSelector(selectLoans);
  const isLoading = useSelector(selectLoansLoading);
  const { showMessage, showConfirm } = useMessage();

  // Modals state
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [selectedLoanForRepay, setSelectedLoanForRepay] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Charger les prêts (on peut le faire ici ou dans HomeScreen)
  useEffect(() => {
    dispatch(fetchLoans());
  }, [dispatch]);

  // ─── Actions ────────────────────────────────────────────────────────
  const handleCreateLoan = async (loanData) => {
    setIsSubmitting(true);
    try {
      await dispatch(createLoan(loanData)).unwrap();
      setShowLoanForm(false);
      setTimeout(() => {
        showMessage('Prêt créé !', `Le prêt pour ${loanData.borrower} a été enregistré avec succès.`, 'success');
      }, 400);
    } catch (error) {
      const msg = typeof error === 'string' ? error : error?.message || 'Impossible de créer le prêt';
      showMessage('Erreur', msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRepay = async ({ id, amount }) => {
    if (!selectedLoanForRepay) return;
    try {
      await dispatch(repayLoanAPI({ id, amount })).unwrap();
      setSelectedLoanForRepay(null);
      setTimeout(() => {
        showMessage('Succès', 'Remboursement enregistré !', 'success');
      }, 400);
    } catch (error) {
      const msg = typeof error === 'string' ? error : error?.message || 'Impossible de rembourser';
      showMessage('Erreur', msg, 'error');
    }
  };

  const handleDelete = (loanId) => {
    showConfirm(
      'Confirmation',
      'Voulez-vous vraiment supprimer ce prêt ?',
      'warning',
      'Supprimer',
      async () => {
        try {
          await dispatch(deleteLoanAPI(loanId)).unwrap();
          showMessage('Succès', 'Prêt supprimé.', 'success');
        } catch (error) {
          const msg = typeof error === 'string' ? error : error?.message || 'Impossible de supprimer';
          showMessage('Erreur', msg, 'error');
        }
      },
      'Annuler'
    );
  };

  // ─── Render Item ────────────────────────────────────────────────────
  const renderLoanItem = ({ item }) => (
    <LoanCard
      loan={item}
      onRepay={(loan) => setSelectedLoanForRepay(loan)}
      onDelete={() => handleDelete(item._id || item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />

      {/* ─── Header ───────────────────────────────────── */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Mes prêts</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowLoanForm(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={20} color="#FFF" style={{ marginRight: 4 }} />
          <Text style={styles.addButtonText}>Nouveau</Text>
        </TouchableOpacity>
      </View>

      {/* ─── Liste des prêts ──────────────────────────── */}
      {isLoading && loans.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : loans.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="document-text-outline" size={64} color={theme.textMuted} />
          <Text style={styles.emptyTitle}>Aucun prêt</Text>
          <Text style={styles.emptyText}>Appuyez sur "Nouveau" pour créer votre premier prêt.</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setShowLoanForm(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.emptyButtonText}>Créer un prêt</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={loans}
          keyExtractor={(item) => (item._id || item.id).toString()}
          renderItem={renderLoanItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          // Optimisations FlatList (ÉTAPE 7)
          removeClippedSubviews={true}
          initialNumToRender={6}
          maxToRenderPerBatch={5}
          windowSize={10}
        />
      )}

      {/* ─── Modals (Remplacés par des Views absolues pour éviter les conflits) ───────────────────────────────────── */}
      {/* Modal Création de Prêt */}
      {showLoanForm && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 1000, elevation: 1000 }]}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <LoanForm
                onSubmit={handleCreateLoan}
                onCancel={() => setShowLoanForm(false)}
                loading={isSubmitting}
              />
            </View>
          </View>
        </View>
      )}

      {/* Modal Remboursement */}
      {!!selectedLoanForRepay && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 1000, elevation: 1000 }]}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <PaymentForm
                loan={selectedLoanForRepay}
                onSubmit={handleRepay}
                onCancel={() => setSelectedLoanForRepay(null)}
              />
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.background,
    },
    pageHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    pageTitle: {
      fontSize: 24,
      fontFamily: 'Poppins_800ExtraBold',
      color: theme.text,
      letterSpacing: -0.3,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primary,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 5,
    },
    addButtonText: {
      color: '#FFFFFF',
      fontFamily: 'Poppins_700Bold',
      fontSize: 14,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: theme.textSecondary,
      fontFamily: 'Poppins_500Medium',
      textAlign: 'center',
      marginTop: 8,
      marginHorizontal: 30,
    },
    emptyTitle: {
      fontSize: 18,
      color: theme.text,
      fontFamily: 'Poppins_700Bold',
      marginTop: 16,
    },
    emptyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1a73e8',
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 16,
      marginTop: 20,
      elevation: 4,
      shadowColor: '#1a73e8',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    emptyButtonText: {
      color: '#FFFFFF',
      fontFamily: 'Poppins_700Bold',
      fontSize: 14,
    },
    // Modals
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: theme.background,
      borderRadius: 20,
      overflow: 'hidden',
      width: '100%',
    },
  });
