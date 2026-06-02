/**
 * ProfileScreen.js — Écran de profil utilisateur Premium
 * Affiche les infos du compte, les statistiques personnelles et les paramètres.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Modal,
  TextInput,
  ActivityIndicator,
  Linking,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useUserStore } from '../zustand/userStore';
import { useSelector } from 'react-redux';
import { selectStatistics, selectLoans } from '../redux/loanSlice';
import UserAvatar from '../components/UserAvatar';
import api from '../services/api';
import { useMessage } from '../context/MessageContext';

const { width } = Dimensions.get('window');

const formatGNF = (val) => {
  if (!val || isNaN(val)) return '0 GNF';
  const num = Number(val);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace('.', ',') + ' M GNF';
  if (num >= 1_000) return (num / 1_000).toFixed(0) + ' K GNF';
  return num.toLocaleString('fr-FR') + ' GNF';
};

// Composant ligne de menu
function MenuItem({ icon, iconColor, iconBg, label, sublabel, onPress, right, noBorder }) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.menuItem,
        { borderBottomColor: theme.border },
        noBorder && { borderBottomWidth: 0 },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIconWrap, { backgroundColor: iconBg || theme.surface }]}>
        <Ionicons name={icon} size={20} color={iconColor || theme.primary} />
      </View>
      <View style={styles.menuText}>
        <Text style={[styles.menuLabel, { color: theme.text }]}>{label}</Text>
        {sublabel && <Text style={[styles.menuSublabel, { color: theme.textSecondary }]}>{sublabel}</Text>}
      </View>
      {right || (
        <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
      )}
    </TouchableOpacity>
  );
}

// Composant section
function Section({ title, children, theme }) {
  return (
    <View style={styles.sectionWrap}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {children}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);
  const statistics = useSelector(selectStatistics);
  const loans = useSelector(selectLoans);
  const { showMessage, showConfirm } = useMessage();

  const [walletBalance, setWalletBalance] = useState(0);
  const [notifications, setNotifications] = useState(true);
  
  // Password Modal State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const res = await api.get('/wallet/balance');
      setWalletBalance(res.data.balance);
    } catch (e) {}
  };

  const handleLogout = () => {
    showConfirm(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      'warning',
      'Déconnecter',
      logout,
      'Annuler'
    );
  };

  const handlePasswordChange = () => {
    if (!oldPassword || !newPassword) {
      showMessage('Erreur', 'Veuillez remplir tous les champs.', 'warning');
      return;
    }
    setIsChangingPwd(true);
    // Simulation d'un appel API
    setTimeout(() => {
      setIsChangingPwd(false);
      setShowPasswordModal(false);
      setOldPassword('');
      setNewPassword('');
      showMessage('Succès', 'Votre mot de passe a été modifié avec succès.', 'success');
    }, 1500);
  };

  // Initiales de l'utilisateur
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  // Date de création du compte (simulée)
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : 'Juin 2025';

  const repaymentRate = statistics.totalLoaned > 0
    ? Math.min(100, parseFloat(((statistics.totalPaid / statistics.totalLoaned) * 100).toFixed(0)))
    : 0;

  // Niveau utilisateur selon activité
  const level = loans?.length >= 10 ? 'Gold' : loans?.length >= 5 ? 'Silver' : 'Standard';
  const levelColor = level === 'Gold' ? '#FFD700' : level === 'Silver' ? '#A0AEC0' : '#1a73e8';
  const levelIcon = level === 'Gold' ? 'star' : level === 'Silver' ? 'ribbon-outline' : 'person-circle-outline';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Hero Card Profil ─────────────────────────── */}
        <LinearGradient
          colors={['#1a73e8', '#0d47a1']}
          start={[0, 0]}
          end={[1, 1]}
          style={styles.heroCard}
        >
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />

          {/* ── Avatar avec bouton édition ──────────────── */}
          <UserAvatar size={90} showEdit={true} style={{ marginBottom: 14 }} />

          {/* Nom & Email */}
          <Text style={styles.heroName}>{user?.name || 'Utilisateur'}</Text>
          <Text style={styles.heroEmail}>{user?.email || 'email@exemple.com'}</Text>

          {/* Niveau */}
          <View style={[styles.levelChip, { backgroundColor: levelColor + '30', borderColor: levelColor + '60' }]}>
            <Ionicons name={levelIcon} size={13} color={levelColor} />
            <Text style={[styles.levelText, { color: levelColor }]}>Compte {level}</Text>
          </View>

          {/* Membre depuis */}
          <Text style={styles.memberSince}>Membre depuis {memberSince}</Text>
        </LinearGradient>

        {/* ── Statistiques rapides ─────────────────────── */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.statValue, { color: theme.text }]}>{loans?.length || 0}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Prêts totaux</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.statValue, { color: '#4CAF50' }]}>{repaymentRate}%</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Taux remb.</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.statValue, { color: '#1a73e8' }]}>{formatGNF(walletBalance)}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Solde</Text>
          </View>
        </View>

        {/* ── Section Compte ───────────────────────────── */}
        <Section title="INFORMATIONS DU COMPTE" theme={theme}>
          <MenuItem
            icon="person-outline"
            iconColor="#1a73e8"
            iconBg="#1a73e810"
            label="Nom complet"
            sublabel={user?.name || '—'}
          />
          <MenuItem
            icon="mail-outline"
            iconColor="#9C27B0"
            iconBg="#9C27B010"
            label="Adresse e-mail"
            sublabel={user?.email || '—'}
          />
          <MenuItem
            icon="wallet-outline"
            iconColor="#4CAF50"
            iconBg="#4CAF5010"
            label="Solde du portefeuille"
            sublabel={formatGNF(walletBalance)}
            noBorder
          />
        </Section>

        {/* ── Section Finances ─────────────────────────── */}
        <Section title="RÉSUMÉ FINANCIER" theme={theme}>
          <MenuItem
            icon="trending-up-outline"
            iconColor="#FF9800"
            iconBg="#FF980010"
            label="Total Prêté"
            sublabel={formatGNF(statistics.totalLoaned)}
          />
          <MenuItem
            icon="checkmark-done-outline"
            iconColor="#4CAF50"
            iconBg="#4CAF5010"
            label="Total Remboursé"
            sublabel={formatGNF(statistics.totalPaid)}
          />
          <MenuItem
            icon="time-outline"
            iconColor="#F44336"
            iconBg="#F4433610"
            label="Encours Restant"
            sublabel={formatGNF(statistics.totalLoaned - statistics.totalPaid)}
            noBorder
          />
        </Section>

        {/* ── Section Préférences ──────────────────────── */}
        <Section title="PRÉFÉRENCES" theme={theme}>
          <MenuItem
            icon={isDark ? 'moon' : 'sunny-outline'}
            iconColor="#9C27B0"
            iconBg="#9C27B010"
            label="Mode sombre"
            sublabel={isDark ? 'Activé' : 'Désactivé'}
            right={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#E0E0E0', true: '#1a73e8' }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <MenuItem
            icon="notifications-outline"
            iconColor="#FF9800"
            iconBg="#FF980010"
            label="Notifications"
            sublabel={notifications ? 'Activées' : 'Désactivées'}
            noBorder
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#E0E0E0', true: '#1a73e8' }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </Section>

        {/* ── Section Sécurité ─────────────────────────── */}
        <Section title="SÉCURITÉ & SUPPORT" theme={theme}>
          <MenuItem
            icon="lock-closed-outline"
            iconColor="#1a73e8"
            iconBg="#1a73e810"
            label="Changer le mot de passe"
            onPress={() => setShowPasswordModal(true)}
          />
          <MenuItem
            icon="shield-checkmark-outline"
            iconColor="#4CAF50"
            iconBg="#4CAF5010"
            label="Vérification du compte"
            sublabel="Compte vérifié ✓"
          />
          <MenuItem
            icon="help-circle-outline"
            iconColor="#FF9800"
            iconBg="#FF980010"
            label="Centre d'aide"
            onPress={() => Linking.openURL('mailto:support@fintechp2p.com?subject=Support%20FinTech%20P2P')}
            noBorder
          />
        </Section>

        {/* ── Bouton Déconnexion ───────────────────────── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color="#F44336" />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={[styles.version, { color: theme.textMuted }]}>FinTech P2P v1.0.0</Text>

      </ScrollView>

      {/* ── Modal Changement de mot de passe ── */}
      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Modifier le mot de passe</Text>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <Ionicons name="close-circle" size={24} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="Ancien mot de passe"
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              value={oldPassword}
              onChangeText={setOldPassword}
            />
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="Nouveau mot de passe"
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <TouchableOpacity 
              style={styles.saveBtn} 
              onPress={handlePasswordChange}
              disabled={isChangingPwd}
            >
              <LinearGradient
                colors={['#1a73e8', '#0d47a1']}
                start={[0, 0]} end={[1, 1]}
                style={styles.saveBtnGrad}
              >
                {isChangingPwd ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Confirmer</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 40 },

  /* Hero */
  heroCard: {
    margin: 16,
    borderRadius: 28,
    paddingVertical: 32,
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  heroCircle1: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -60,
    right: -40,
  },
  heroCircle2: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -30,
    left: -10,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 14,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    fontSize: 34,
    fontFamily: 'Poppins_800ExtraBold',
    color: '#FFFFFF',
  },
  levelBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  heroName: {
    fontSize: 22,
    fontFamily: 'Poppins_800ExtraBold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroEmail: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 14,
  },
  levelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 10,
  },
  levelText: {
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
  },
  memberSince: {
    fontSize: 11,
    fontFamily: 'Poppins_400Regular',
    color: 'rgba(255,255,255,0.55)',
  },

  /* Stats */
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  statValue: {
    fontSize: 16,
    fontFamily: 'Poppins_800ExtraBold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'Poppins_500Medium',
    textAlign: 'center',
  },

  /* Section */
  sectionWrap: {
    marginHorizontal: 16,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },

  /* Menu Item */
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuText: { flex: 1 },
  menuLabel: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
  },
  menuSublabel: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 1,
  },

  /* Logout */
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: '#F4433612',
    borderWidth: 1,
    borderColor: '#F4433630',
  },
  logoutText: {
    fontSize: 15,
    fontFamily: 'Poppins_700Bold',
    color: '#F44336',
  },

  version: {
    textAlign: 'center',
    fontSize: 11,
    fontFamily: 'Poppins_400Regular',
    marginTop: 20,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontFamily: 'Poppins_400Regular',
    marginBottom: 16,
  },
  saveBtn: {
    marginTop: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  saveBtnGrad: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
  },
});
