import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function MessageModal({ visible, onClose, title, message, type = 'info', buttonText = 'OK', isConfirm = false, onConfirm = null, cancelText = 'Annuler' }) {
  const { theme, isDark } = useTheme();
  
  const scaleValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleValue.setValue(0);
      opacityValue.setValue(0);
    }
  }, [visible]);

  if (!visible) return null;

  // Définir les couleurs et icônes en fonction du type
  let colors = ['#1a73e8', '#0d47a1']; // info default
  let iconName = 'information';
  
  switch (type) {
    case 'success':
      colors = ['#4CAF50', '#2E7D32'];
      iconName = 'checkmark';
      break;
    case 'error':
      colors = ['#F44336', '#C62828'];
      iconName = 'close';
      break;
    case 'warning':
      colors = ['#FF9800', '#E65100'];
      iconName = 'warning';
      break;
    case 'info':
    default:
      colors = ['#1a73e8', '#0d47a1'];
      iconName = 'information';
      break;
  }

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)' }]}>
        <Animated.View style={[styles.modalContainer, { backgroundColor: theme.card, transform: [{ scale: scaleValue }], opacity: opacityValue }]}>
          
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={colors}
              style={[styles.iconBackground, { shadowColor: colors[0] }]}
              start={[0, 0]} end={[1, 1]}
            >
              <Ionicons name={iconName} size={50} color="#FFF" />
            </LinearGradient>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>

          {isConfirm ? (
            <View style={styles.confirmRow}>
              <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={[styles.buttonWrapper, styles.halfBtn, { backgroundColor: theme.border }]}>
                <Text style={[styles.buttonText, { color: theme.textSecondary }]}>{cancelText}</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.8} onPress={handleConfirm} style={[styles.buttonWrapper, styles.halfBtn]}>
                <LinearGradient colors={colors} style={styles.buttonHalf} start={[0, 0]} end={[1, 1]}>
                  <Text style={styles.buttonText}>{buttonText}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.buttonWrapper}>
              <LinearGradient colors={colors} style={styles.button} start={[0, 0]} end={[1, 1]}>
                <Text style={styles.buttonText}>{buttonText}</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 32,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 20,
  },
  iconContainer: {
    marginBottom: 20,
    marginTop: -10,
  },
  iconBackground: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins_800ExtraBold',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  buttonWrapper: {
    width: '100%',
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  halfBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  buttonHalf: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 15,
    fontFamily: 'Poppins_700Bold',
    textAlign: 'center',
    paddingVertical: 16, // added padding here for standard non-gradient btn
  },
});
