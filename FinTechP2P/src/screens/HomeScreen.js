/**
 * HomeScreen.js
 * Écran principal — Tableau de bord KPI + actions rapides.
 * Connecté à Redux pour l'affichage des statistiques et à Zustand pour l'utilisateur.
 */

import React, { useEffect, useCallback, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useUserStore } from '../zustand/userStore';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLoans, selectStatistics, selectLoansLoading } from '../redux/loanSlice';
import Dashboard from '../components/Dashboard';
import UserAvatar from '../components/UserAvatar';
import DepositModal from '../components/DepositModal';
import { useMessage } from '../context/MessageContext';
import api from '../services/api';
import { Ionicons } from '@expo/vector-icons';

const formatGNF = (val) => {
  if (!val || isNaN(val)) return '0 GNF';
  const num = Number(val);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace('.', ',') + ' M GNF';
  if (num >= 1_000) return (num / 1_000).toFixed(0) + ' K GNF';
  return num.toLocaleString('fr-FR') + ' GNF';
};

export default function HomeScreen({ navigation }) {
  const { theme, isDark, toggleTheme } = useTheme();

  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);

  const [walletBalance, setWalletBalance] = useState(0);
  const [showWalletBalance, setShowWalletBalance] = useState(true);
  const [isDepositing, setIsDepositing] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);

  const { showMessage, showConfirm } = useMessage();

  const dispatch = useDispatch();
  const statistics = useSelector(selectStatistics);
  const isLoading = useSelector(selectLoansLoading);

  // ─── Animations d'entrée ────────────────────────────────────────────
  const headerAnim   = useRef(new Animated.Value(0)).current;
  const walletAnim   = useRef(new Animated.Value(0)).current;
  const dashAnim     = useRef(new Animated.Value(0)).current;
  const actionsAnim  = useRef(new Animated.Value(0)).current;
  const tipAnim      = useRef(new Animated.Value(0)).current;

  const makeSlide = (anim, delay) =>
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

  useEffect(() => {
    Animated.stagger(100, [
      makeSlide(headerAnim, 0),
      makeSlide(walletAnim, 0),
      makeSlide(dashAnim, 0),
      makeSlide(actionsAnim, 0),
      makeSlide(tipAnim, 0),
    ]).start();
  }, []);

  const animStyle = (anim, offsetY = 30) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] }) }],
  });
  // ────────────────────────────────────────────────────────────────────

  useEffect(() => {
    dispatch(fetchLoans());
    fetchBalance();
  }, [dispatch]);

  const fetchBalance = async () => {
    try {
      const res = await api.get('/wallet/balance');
      setWalletBalance(res.data.balance);
      useUserStore.getState().updateUser({ balance: res.data.balance });
    } catch (err) {
      console.error('Erreur lors de la récupération du solde', err);
    }
  };

  const onRefresh = useCallback(() => {
    dispatch(fetchLoans());
    fetchBalance();
  }, [dispatch]);

  const handleDeposit = () => {
    setShowDepositModal(true);
  };

  const handleConfirmDeposit = async (parsed) => {
    setIsDepositing(true);
    try {
      const res = await api.post('/wallet/deposit', { amount: parsed });
      setWalletBalance(res.data.balance);
      useUserStore.getState().updateUser({ balance: res.data.balance });
      setShowDepositModal(false);
      showMessage('Dépôt Réussi', `Votre compte a été rechargé de ${formatGNF(parsed)} !`, 'success', 'Super !');
    } catch (err) {
      showMessage('Erreur', err.response?.data?.message || 'Impossible de faire le dépôt', 'error');
    } finally {
      setIsDepositing(false);
    }
  };

  const handleLogout = () => {
    showConfirm(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      'warning',
      'Oui, me déconnecter',
      logout,
      'Annuler'
    );
  };

  // Heure du jour
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor="#1a73e8" />
        }
      >
        {/* ─── Header Utilisateur ─────────────────────────────────── */}
        <Animated.View style={animStyle(headerAnim, 25)}>
          <View style={styles.header}>
            {/* Avatar + Nom */}
            <View style={styles.userInfo}>
              <UserAvatar size={48} showEdit={false} />
              <View style={styles.userNameWrap}>
                <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>
                  {user?.name || 'Utilisateur'}
                </Text>
                <Text style={[styles.userSub, { color: theme.textSecondary }]}>
                  Tableau de bord
                </Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: theme.surface }]}
                onPress={toggleTheme}
                activeOpacity={0.8}
              >
                <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={20} color={theme.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: '#FF3B3015' }]}
                onPress={handleLogout}
                activeOpacity={0.8}
              >
                <Ionicons name="log-out-outline" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* ─── Carte Portefeuille ─────────────────────────────── */}
        <Animated.View style={animStyle(walletAnim, 35)}>
          <LinearGradient
            colors={['#1a73e8', '#0d47a1']}
            start={[0, 0]}
            end={[1, 1]}
            style={styles.walletCard}
          >
            <View style={styles.walletCircle1} />
            <View style={styles.walletCircle2} />

            <View style={styles.walletTop}>
              <View>
                <Text style={styles.walletLabel}>Solde disponible</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={styles.walletBalance}>
                    {showWalletBalance ? formatGNF(walletBalance) : '**** GNF'}
                  </Text>
                  <TouchableOpacity onPress={() => setShowWalletBalance(!showWalletBalance)} activeOpacity={0.7} style={{ padding: 4 }}>
                    <Ionicons name={showWalletBalance ? "eye-off-outline" : "eye-outline"} size={24} color="rgba(255,255,255,0.8)" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.walletIconWrap}>
                <Ionicons name="wallet-outline" size={28} color="rgba(255,255,255,0.9)" />
              </View>
            </View>

            <View style={styles.walletBottom}>
              <View style={styles.walletMeta}>
                <Ionicons name="person-outline" size={14} color="rgba(255,255,255,0.7)" />
                <Text style={styles.walletMetaText}>{user?.name || '—'}</Text>
              </View>
              <TouchableOpacity
                style={styles.rechargeBtn}
                onPress={handleDeposit}
                disabled={isDepositing}
                activeOpacity={0.85}
              >
                <Ionicons name="add-outline" size={16} color="#1a73e8" />
                <Text style={styles.rechargeBtnText}>
                  {isDepositing ? 'Rechargement...' : 'Recharger'}
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ─── Dashboard KPI ─────────────────────────────────── */}
        <Animated.View style={animStyle(dashAnim, 40)}>
          <Dashboard statistics={statistics} loading={isLoading} />
        </Animated.View>

        {/* ─── Actions Rapides ────────────────────────────────── */}
        <Animated.View style={[animStyle(actionsAnim, 45), styles.section, { marginTop: 24 }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Actions rapides</Text>
          <View style={styles.actionsGrid}>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => navigation.navigate('Loans')}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#1a73e8', '#0d47a1']} style={styles.actionIconGrad}>
                <Ionicons name="list-outline" size={24} color="#FFF" />
              </LinearGradient>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Mes Prêts</Text>
              <Text style={[styles.actionSub, { color: theme.textSecondary }]}>Voir tous les prêts</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => navigation.navigate('Loans')}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#4CAF50', '#2E7D32']} style={styles.actionIconGrad}>
                <Ionicons name="add-circle-outline" size={24} color="#FFF" />
              </LinearGradient>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Nouveau Prêt</Text>
              <Text style={[styles.actionSub, { color: theme.textSecondary }]}>Créer un prêt</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={handleDeposit}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#FF9800', '#E65100']} style={styles.actionIconGrad}>
                <Ionicons name="cash-outline" size={24} color="#FFF" />
              </LinearGradient>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Recharger</Text>
              <Text style={[styles.actionSub, { color: theme.textSecondary }]}>Dépôt Mobile Money</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => navigation.navigate('Statistics')}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#9C27B0', '#6A1B9A']} style={styles.actionIconGrad}>
                <Ionicons name="stats-chart-outline" size={24} color="#FFF" />
              </LinearGradient>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Statistiques</Text>
              <Text style={[styles.actionSub, { color: theme.textSecondary }]}>Analyser les données</Text>
            </TouchableOpacity>

          </View>
        </Animated.View>

        {/* ─── Astuce ─────────────────────────────────────────── */}
        <Animated.View style={animStyle(tipAnim, 50)}>
          <View style={[styles.tipCard, { backgroundColor: '#1a73e810', borderColor: '#1a73e830' }]}>
            <Ionicons name="bulb-outline" size={22} color="#1a73e8" style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.tipTitle, { color: theme.text }]}>Bon à savoir</Text>
              <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                Rechargez votre compte avant de créer un prêt. Le montant prêté est automatiquement déduit de votre solde.
              </Text>
            </View>
          </View>
        </Animated.View>

      </ScrollView>

      {/* ─── Premium Deposit Modal ──────────────────────────── */}
      <DepositModal
        visible={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        onDeposit={handleConfirmDeposit}
        loading={isDepositing}
        balance={walletBalance}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  userNameWrap: {
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginBottom: 1,
  },
  userName: {
    fontSize: 17,
    fontFamily: 'Poppins_800ExtraBold',
    letterSpacing: -0.3,
  },
  userSub: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 1,
  },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Wallet Card */
  walletCard: {
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  walletCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -50,
    right: -30,
  },
  walletCircle2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -20,
    left: 30,
  },
  walletTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  walletLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    marginBottom: 6,
  },
  walletBalance: {
    color: '#FFFFFF',
    fontSize: 30,
    fontFamily: 'Poppins_900Black',
    letterSpacing: -1,
  },
  walletIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  walletBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  walletMetaText: {
    color: 'rgba(255,255,255,0.7)',
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
  },
  rechargeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  rechargeBtnText: {
    color: '#1a73e8',
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },

  /* Section */
  section: { paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    marginBottom: 14,
  },

  /* Actions Grid */
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '47%',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    gap: 10,
  },
  actionIconGrad: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  actionSub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
  },

  /* Tip */
  tipCard: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  tipTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    marginBottom: 4,
  },
  tipText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },
});
