import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { height } = Dimensions.get('window');

const PREDEFINED_AMOUNTS = [100000, 500000, 1000000, 5000000];

export default function DepositModal({ visible, onClose, onDeposit, loading, balance = 0 }) {
  const { theme, isDark } = useTheme();
  const styles = makeStyles(theme);

  const [amount, setAmount] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('orange');
  const [showBalance, setShowBalance] = useState(false);

  const translateY = new Animated.Value(height);

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4,
      }).start();
    } else {
      setAmount('');
    }
  }, [visible]);

  const handleClose = () => {
    Animated.timing(translateY, {
      toValue: height,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  const handleConfirm = () => {
    const parsedAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (parsedAmount > 0) {
      onDeposit(parsedAmount);
    }
  };

  const formatGNF = (val) => {
    if (!val) return '';
    const num = parseFloat(val.replace(/[^0-9]/g, ''));
    if (isNaN(num)) return '';
    return num.toLocaleString('fr-FR').replace(/\s/g, '\u202F');
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)' }]}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />
        
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Animated.View style={[styles.modalContainer, { transform: [{ translateY }], maxHeight: '95%' }]}>
            <ScrollView 
              showsVerticalScrollIndicator={false} 
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 20 }}
            >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.dragIndicator} />
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close-circle" size={28} color={theme.textMuted} />
              </TouchableOpacity>
              <Text style={styles.title}>Recharger</Text>
              <Text style={styles.subtitle}>Ajoutez des fonds via Mobile Money</Text>
            </View>

            {/* Virtual Card Graphic */}
            <View style={styles.cardWrapper}>
              <LinearGradient
                colors={isDark ? ['#1e1e1e', '#2c2c2c'] : ['#1a73e8', '#0d47a1']}
                start={[0, 0]} end={[1, 1]}
                style={styles.virtualCard}
              >
                <View style={styles.cardCircle1} />
                <View style={styles.cardCircle2} />

                <View style={styles.cardTop}>
                  <Ionicons name="card-outline" size={32} color="rgba(255,255,255,0.9)" />
                  <Ionicons name="wifi" size={24} color="rgba(255,255,255,0.8)" style={{ transform: [{ rotate: '90deg' }] }} />
                </View>

                <View style={styles.cardMiddle}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={styles.cardNumber}>
                      {showBalance ? formatGNF(String(balance)) + ' GNF' : '**** **** **** GNF'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowBalance(!showBalance)} activeOpacity={0.7} style={{ padding: 4 }}>
                      <Ionicons name={showBalance ? "eye-off-outline" : "eye-outline"} size={22} color="rgba(255,255,255,0.8)" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.cardBottom}>
                  <View>
                    <Text style={styles.cardLabel}>COMPTE RECHARGE</Text>
                    <Text style={styles.cardName}>MON PORTEFEUILLE</Text>
                  </View>
                  <Text style={styles.cardBrand}>GNF</Text>
                </View>
              </LinearGradient>
            </View>

            {/* Provider Selection */}
            <View style={styles.providerRow}>
              <TouchableOpacity 
                style={[styles.providerBtn, selectedProvider === 'orange' && styles.providerBtnActiveOrange]}
                onPress={() => setSelectedProvider('orange')}
                activeOpacity={0.8}
              >
                <Text style={[styles.providerText, selectedProvider === 'orange' && {color: '#FFF'}]}>Orange Money</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.providerBtn, selectedProvider === 'mtn' && styles.providerBtnActiveMtn]}
                onPress={() => setSelectedProvider('mtn')}
                activeOpacity={0.8}
              >
                <Text style={[styles.providerText, selectedProvider === 'mtn' && {color: '#000'}]}>MTN MoMo</Text>
              </TouchableOpacity>
            </View>

            {/* Amount Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>GNF</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
                value={formatGNF(amount)}
                onChangeText={setAmount}
                autoFocus
              />
            </View>

            {/* Quick Amounts */}
            <View style={styles.quickAmounts}>
              {PREDEFINED_AMOUNTS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.quickBtn}
                  onPress={() => setAmount(String(amt))}
                >
                  <Text style={styles.quickBtnText}>+{amt / 1000}K</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={loading || !amount || parseFloat(amount.replace(/[^0-9]/g, '')) <= 0}
              onPress={handleConfirm}
            >
              <LinearGradient
                colors={loading || !amount || parseFloat(amount.replace(/[^0-9]/g, '')) <= 0 
                  ? [theme.surface, theme.surface] 
                  : selectedProvider === 'orange' ? ['#FF7900', '#FF5100'] : ['#FFCC00', '#E5B800']}
                start={[0, 0]} end={[1, 1]}
                style={styles.confirmBtn}
              >
                {loading ? (
                  <ActivityIndicator color={selectedProvider === 'mtn' ? '#000' : '#FFF'} />
                ) : (
                  <Text style={[styles.confirmBtnText, selectedProvider === 'mtn' && !(!amount || parseFloat(amount.replace(/[^0-9]/g, '')) <= 0) ? {color: '#000'} : {color: !amount ? theme.textMuted : '#FFF'}]}>
                    Confirmer le dépôt
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    backgroundColor: theme.card,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 24,
  },
  header: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 24,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: theme.border,
    borderRadius: 3,
    marginBottom: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 0,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Poppins_800ExtraBold',
    color: theme.text,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: theme.textSecondary,
    marginTop: 4,
  },
  cardWrapper: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: -10,
  },
  virtualCard: {
    width: '100%',
    height: 180,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  cardCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -50,
    right: -40,
  },
  cardCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.03)',
    bottom: -30,
    left: -20,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardMiddle: {
    marginTop: 10,
  },
  cardNumber: {
    fontFamily: 'Poppins_800ExtraBold',
    fontSize: 22,
    color: '#FFF',
    letterSpacing: 2,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 2,
  },
  cardName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#FFF',
    letterSpacing: 1,
  },
  cardBrand: {
    fontFamily: 'Poppins_900Black',
    fontSize: 18,
    color: '#FFF',
    fontStyle: 'italic',
  },
  providerRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  providerBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: theme.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  providerText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: theme.textSecondary,
  },
  providerBtnActiveOrange: {
    backgroundColor: '#FF7900',
    borderColor: '#FF7900',
  },
  providerBtnActiveMtn: {
    backgroundColor: '#FFCC00',
    borderColor: '#FFCC00',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: theme.border,
    paddingBottom: 10,
    marginHorizontal: 20,
  },
  currencySymbol: {
    fontSize: 24,
    fontFamily: 'Poppins_700Bold',
    color: theme.textSecondary,
    marginRight: 8,
  },
  amountInput: {
    fontSize: 48,
    fontFamily: 'Poppins_800ExtraBold',
    color: theme.text,
    minWidth: 100,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  quickBtn: {
    backgroundColor: theme.surface,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },
  quickBtnText: {
    fontFamily: 'Poppins_700Bold',
    color: theme.text,
    fontSize: 13,
  },
  confirmBtn: {
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
  },
  confirmBtnText: {
    fontFamily: 'Poppins_800ExtraBold',
    fontSize: 16,
  },
});
