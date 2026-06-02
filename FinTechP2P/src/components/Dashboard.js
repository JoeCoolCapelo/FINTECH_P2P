/**
 * Dashboard.js — Tableau de bord KPI Premium
 * Design professionnel avec carte hero, grille KPI et barre de progression.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const formatGNF = (amount) => {
  if (!amount || isNaN(Number(amount))) return '0 GNF';
  const num = Number(amount);
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace('.', ',') + ' M GNF';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(0) + ' K GNF';
  }
  return num.toLocaleString('fr-FR') + ' GNF';
};

export default function Dashboard({ statistics = {}, loading = false }) {
  const { theme } = useTheme();

  const {
    totalLoaned = 0,
    totalPaid = 0,
    activeLoans = 0,
  } = statistics;

  const repaymentRate =
    totalLoaned > 0
      ? Math.min(100, parseFloat(((totalPaid / totalLoaned) * 100).toFixed(1)))
      : 0;

  const outstanding = parseFloat((totalLoaned - totalPaid).toFixed(2));

  const kpiData = [
    {
      icon: 'trending-up-outline',
      iconBg: '#4CAF50',
      label: 'Total Prêté',
      value: formatGNF(totalLoaned),
    },
    {
      icon: 'checkmark-done-outline',
      iconBg: '#2196F3',
      label: 'Remboursé',
      value: formatGNF(totalPaid),
    },
    {
      icon: 'time-outline',
      iconBg: '#FF9800',
      label: 'Encours',
      value: formatGNF(outstanding),
    },
    {
      icon: 'receipt-outline',
      iconBg: '#9C27B0',
      label: 'Prêts Actifs',
      value: String(activeLoans),
    },
  ];

  return (
    <View style={styles.wrapper}>

      {/* ── Carte Hero Solde ─────────────────────────── */}
      <LinearGradient
        colors={['#1a73e8', '#0d47a1']}
        start={[0, 0]}
        end={[1, 1]}
        style={styles.heroCard}
      >
        {/* Cercles décoratifs */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        <View style={styles.heroContent}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Portefeuille Total</Text>
              <Text style={styles.heroValue}>{formatGNF(totalLoaned)}</Text>
            </View>
            <View style={styles.heroBadge}>
              <Ionicons name="stats-chart" size={16} color="#FFF" />
              <Text style={styles.heroBadgeText}>P2P</Text>
            </View>
          </View>

          {/* Barre de progression */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Taux de remboursement</Text>
              <Text style={styles.progressPercent}>{repaymentRate}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${repaymentRate}%` }]} />
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* ── Grille 2×2 KPI ──────────────────────────── */}
      <View style={styles.kpiGrid}>
        {kpiData.map((item, index) => (
          <View key={index} style={[styles.kpiCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <View style={[styles.kpiIconWrap, { backgroundColor: item.iconBg + '18' }]}>
              <Ionicons name={item.icon} size={22} color={item.iconBg} />
            </View>
            <Text style={[styles.kpiValue, { color: theme.text }]}>{item.value}</Text>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>{item.label}</Text>
          </View>
        ))}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    gap: 16,
    marginTop: 16,
  },

  /* ── Hero Card ─────────────────────────────── */
  heroCard: {
    borderRadius: 24,
    overflow: 'hidden',
    paddingVertical: 24,
    paddingHorizontal: 20,
    elevation: 8,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  circle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -60,
    right: -40,
  },
  circle2: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -30,
    left: 20,
  },
  heroContent: {
    gap: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'Poppins_500Medium',
    marginBottom: 4,
  },
  heroValue: {
    fontSize: 32,
    color: '#FFFFFF',
    fontFamily: 'Poppins_900Black',
    letterSpacing: -1,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
  },
  progressSection: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
  },
  progressPercent: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#64FFDA',
    borderRadius: 3,
  },

  /* ── KPI Grid 2×2 ────────────────────────── */
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    width: (width - 44) / 2,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    gap: 10,
  },
  kpiIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 18,
    fontFamily: 'Poppins_800ExtraBold',
    letterSpacing: -0.5,
  },
  kpiLabel: {
    fontSize: 12,
    fontFamily: 'Poppins_500Medium',
  },
});
