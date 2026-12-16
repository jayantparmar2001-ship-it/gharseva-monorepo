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
import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';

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
      AdminLogin: 'admin/login',
      AdminDashboard: 'admin',
    },
  },
};

function AppNavigator() {
  const { isAuthLoading } = useApp();

  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
        <LogoLoader source={require('./assets/icon.png')} />
        <Text style={{ fontSize: 24, fontWeight: '800', color: COLORS.primary, marginTop: 16 }}>
          GharSeva Admin
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ animation: 'fade' }} />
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
    <AppProvider appRole="admin">
      <AppNavigator />
    </AppProvider>
  );
}
