import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Dimensions,
  StatusBar,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  // Animations pour l'entrée
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Animation flottante en boucle
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim, floatAnim]);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-15, 15], // Monte de 15px, descend de 15px
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ─── FOND PRINCIPAL BLEU (Adapté à l'image) ─── */}
      <LinearGradient
        colors={['#4A7CFF', '#355AD9', '#1E328A']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* ─── IMAGE 3D PRINCIPALE FLOTTANTE (Arrière-plan) ─── */}
      <Animated.View 
        style={[
          styles.imageContainer, 
          { transform: [{ translateY }, { scale: 1.1 }] }
        ]} 
        pointerEvents="none"
      >
        <Image 
          source={require('../../assets/hero3d.png')} 
          style={styles.heroImage} 
          resizeMode="cover" 
        />
      </Animated.View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        {/* ─── HEADER (Top Left & Top Right) ─── */}
        <View style={styles.header}>
          <Text style={styles.logoText}>FinTechP2P</Text>
          <Text style={styles.taglineText}>La nouvelle ère</Text>
        </View>

        {/* ─── TEXTE PRINCIPAL (Bottom Right) ─── */}
        <View style={styles.textContainer} pointerEvents="none">
          <Text style={styles.mainTitle}>Paiements</Text>
          <Text style={styles.mainTitle}>Sans Limites</Text>
          <Text style={styles.subTitle}>
            Gérez vos prêts et investissements{'\n'}
            en toute simplicité avec notre{'\n'}
            terminal virtuel de nouvelle génération.
          </Text>
        </View>

        {/* ─── BOUTON GET STARTED (Bottom Left) ─── */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>Commencer !</Text>
          </TouchableOpacity>

          {/* Lien de connexion discret juste en dessous pour ne pas casser le design */}
          <TouchableOpacity
            style={styles.loginLinkBox}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Text style={styles.loginLinkText}>
              Déjà un compte ? <Text style={styles.loginLinkTextBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        </View>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4A7CFF', // Bleu de fond similaire à l'image
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    zIndex: 10,
  },
  
  /* ─── HEADER ─── */
  header: {
    position: 'absolute',
    top: 60,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 20,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  taglineText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontFamily: 'Poppins_500Medium',
    maxWidth: 150,
    textAlign: 'right',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  /* ─── IMAGE 3D PRINCIPALE (Arrière-plan) ─── */
  imageContainer: {
    position: 'absolute',
    top: height * 0.1,
    left: width * 0.05,
    width: width * 0.9,
    height: height * 0.65,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },

  /* ─── TEXTE PRINCIPAL (Bottom Right) ─── */
  textContainer: {
    position: 'absolute',
    bottom: height * 0.25,
    right: 24,
    alignItems: 'flex-end',
    zIndex: 10,
  },
  mainTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontFamily: 'Poppins_900Black',
    letterSpacing: -1,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
    lineHeight: 36,
  },
  subTitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    marginTop: 10,
    lineHeight: 20,
    textAlign: 'right',
  },

  /* ─── BOTTOM SECTION (Bouton) ─── */
  bottomSection: {
    position: 'absolute',
    bottom: 50,
    left: 24,
    zIndex: 20,
  },
  primaryButton: {
    backgroundColor: '#FFD700', // Jaune vif (Get Started!)
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
    alignSelf: 'flex-start',
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 16,
    fontFamily: 'Poppins_800ExtraBold',
  },
  loginLinkBox: {
    marginTop: 16,
    marginLeft: 5,
  },
  loginLinkText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
  },
  loginLinkTextBold: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_700Bold',
    textDecorationLine: 'underline',
  },
});
