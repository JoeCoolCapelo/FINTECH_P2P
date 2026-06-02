/**
 * App.js — Point d'entrée principal de FinTech P2P
 *
 * Architecture de navigation (conditionnelle) :
 *   NavigationContainer
 *     └── Stack
 *           ├── (Non authentifié)
 *           │     ├── LoginScreen
 *           │     └── RegisterScreen
 *           └── (Authentifié)
 *                 └── MainTabs (Bottom Tabs)
 *                       ├── HomeScreen  (Accueil)
 *                       └── LoanScreen  (Prêts)
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

// ─── Fontes & Icones ────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import { 
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  Poppins_900Black
} from '@expo-google-fonts/poppins';

// ─── Navigation ────────────────────────────────────────────────────────────
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// ─── Redux & Zustand ───────────────────────────────────────────────────────
import { Provider } from 'react-redux';
import store from './src/redux/store';
import { useUserStore } from './src/zustand/userStore';

// ─── Theme & Context ───────────────────────────────────────────────────────
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { MessageProvider } from './src/context/MessageContext';

// ─── Écrans ────────────────────────────────────────────────────────────────
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoanScreen from './src/screens/LoanScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import HistoryScreen from './src/screens/HistoryScreen';

// ─── Navigators ────────────────────────────────────────────────────────────
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ──────────────────────────────────────────────────────────────────────────
// Bottom Tab Navigator (écrans principaux après authentification)
// ──────────────────────────────────────────────────────────────────────────
function MainTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 10,
          paddingTop: 6,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: '#1a73e8',
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Poppins_600SemiBold',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Loans"
        component={LoanScreen}
        options={{
          tabBarLabel: 'Prêts',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'Historique',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'time' : 'time-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Stack Navigator principal (Rendu conditionnel)
// ──────────────────────────────────────────────────────────────────────────
function AppNavigator() {
  const { theme } = useTheme();
  
  // Lecture de l'état d'authentification depuis Zustand
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isLoadingAuth = useUserStore((state) => state.isLoadingAuth);
  const initAuth = useUserStore((state) => state.initAuth);

  const [fontsLoaded] = Font.useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
    Poppins_900Black,
  });

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Si on est en train de vérifier le token ou charger les fonts
  if (isLoadingAuth || !fontsLoaded) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.background },
          gestureEnabled: true,
          gestureDirection: 'horizontal',
        }}
      >
        {isAuthenticated ? (
          // ── Utilisateur connecté ───────────────────────────────
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Statistics" component={StatisticsScreen} />
          </>
        ) : (
          // ── Utilisateur déconnecté ──────────────────────────────
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Composant racine
// ──────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <MessageProvider>
        <Provider store={store}>
          <AppNavigator />
          <StatusBar style="auto" />
        </Provider>
      </MessageProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
