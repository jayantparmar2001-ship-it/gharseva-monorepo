import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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

import OnboardingScreen from './src/screens/onboarding/OnboardingScreen';
import LoginScreen from './src/screens/onboarding/LoginScreen';
import OTPVerificationScreen from './src/screens/booking/OTPVerificationScreen';
import ChatScreen from './src/screens/chat/ChatScreen';

import HomeScreen from './src/screens/tabs/HomeScreen';
import BookingsScreen from './src/screens/tabs/BookingsScreen';
import ProfileScreen from './src/screens/tabs/ProfileScreen';
import SavedAddressesScreen from './src/screens/tabs/SavedAddressesScreen';
import GharSevaWalletScreen from './src/screens/tabs/GharSevaWalletScreen';
import ClaimGiftCardScreen from './src/screens/tabs/ClaimGiftCardScreen';
import AboutUsScreen from './src/screens/tabs/AboutUsScreen';
import TermsOfServicesScreen from './src/screens/tabs/TermsOfServicesScreen';
import PrivacyPolicyScreen from './src/screens/tabs/PrivacyPolicyScreen';

import CategoriesScreen from './src/screens/booking/CategoriesScreen';
import ServiceOptionsScreen from './src/screens/booking/ServiceOptionsScreen';
import BookingFlowScreen from './src/screens/booking/BookingFlowScreen';
import SearchingProScreen from './src/screens/booking/SearchingProScreen';
import PaymentScreen from './src/screens/booking/PaymentScreen';
import BookingConfirmedScreen from './src/screens/booking/BookingConfirmedScreen';
import TrackingScreen from './src/screens/tracking/TrackingScreen';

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
const Tab = createBottomTabNavigator();

function TabIcon({ icon, focused }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45 }}>{icon}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 10,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ focused }) => <TabIcon icon="📋" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon icon="👤" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const linking = {
  prefixes: [Linking.createURL('/'), 'http://localhost:8082', 'http://localhost:8081'],
  config: {
    screens: {
      Onboarding: 'onboarding',
      Login: 'login',
      OTPVerification: 'verify-otp',
      MainTabs: {
        screens: {
          Home: 'home',
          Bookings: 'bookings',
          Profile: 'profile',
        },
      },
      Categories: 'categories',
      ServiceOptions: 'services/:categoryId',
      BookingFlow: 'book',
      SearchingPro: 'searching-pro',
      PaymentScreen: 'payment',
      BookingConfirmed: 'booking-confirmed',
      ActiveBooking: 'booking/:bookingId',
      Chat: 'chat',
      TrackingScreen: 'track',
      SavedAddresses: 'addresses',
      GharSevaWallet: 'wallet',
      ClaimGiftCard: 'gift-card',
      AboutUs: 'about',
      TermsOfServices: 'terms',
      PrivacyPolicy: 'privacy',
    },
  },
};

function AppNavigator() {
  const { currentUser, isAuthLoading } = useApp();
  const [onboarded, setOnboarded] = useState(false);

  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
        <LogoLoader source={require('./assets/icon.png')} />
        <Text style={{ fontSize: 24, fontWeight: '800', color: COLORS.primary, marginTop: 16 }}>GharSeva</Text>
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!currentUser ? (
          <>
            {!onboarded && (
              <Stack.Screen name="Onboarding">
                {(props) => <OnboardingScreen {...props} onDone={() => setOnboarded(true)} />}
              </Stack.Screen>
            )}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Categories" component={CategoriesScreen} />
            <Stack.Screen name="ServiceOptions" component={ServiceOptionsScreen} />
            <Stack.Screen name="BookingFlow" component={BookingFlowScreen} />
            <Stack.Screen name="SearchingPro" component={SearchingProScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
            <Stack.Screen name="BookingConfirmed" component={BookingConfirmedScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="ActiveBooking" component={BookingConfirmedScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="TrackingScreen" component={TrackingScreen} />
            <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
            <Stack.Screen name="GharSevaWallet" component={GharSevaWalletScreen} />
            <Stack.Screen name="ClaimGiftCard" component={ClaimGiftCardScreen} />
            <Stack.Screen name="AboutUs" component={AboutUsScreen} />
            <Stack.Screen name="TermsOfServices" component={TermsOfServicesScreen} />
            <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
          </>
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
    <AppProvider appRole="user">
      <AppNavigator />
    </AppProvider>
  );
}
