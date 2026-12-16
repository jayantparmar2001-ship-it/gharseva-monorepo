import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, Platform } from 'react-native';
import {
  useFonts,
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import * as Linking from 'expo-linking';

import { AppProvider, useApp, COLORS, LogoLoader } from '@gharseva/shared';
import LoginScreen from './src/screens/onboarding/LoginScreen';
import ProviderDashboardScreen from './src/screens/provider/ProviderDashboardScreen';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.type = 'text/css';
  style.appendChild(
    document.createTextNode(`
      body, input, textarea, button, select {
        font-family: 'Outfit_400Regular', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
    `)
  );
  document.head.appendChild(style);
}

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: [Linking.createURL('/'), 'http://localhost:8082', 'http://localhost:8081'],
  config: {
    screens: {
      Login: 'login',
      ProviderDashboard: 'dashboard',
    },
  },
};

function AppNavigator() {
  const { currentUser, isAuthLoading } = useApp();

  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
        <LogoLoader source={require('./assets/icon.png')} />
        <Text style={{ fontSize: 24, fontWeight: '800', color: COLORS.primary, marginTop: 16 }}>
          GharSeva Pro
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!currentUser ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="ProviderDashboard" component={ProviderDashboardScreen} options={{ animation: 'fade' }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppProvider appRole="provider">
      <AppNavigator />
    </AppProvider>
  );
}
