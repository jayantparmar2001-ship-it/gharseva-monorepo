import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useApp } from '@gharseva/shared';

export default function LoginScreen({ navigation }) {
  const { requestBookingOTP } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Custom alert modal states
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalMsg, setSuccessModalMsg] = useState('');
  const [successModalTitle, setSuccessModalTitle] = useState('');
  const [successModalEmoji, setSuccessModalEmoji] = useState('🎉');

  const showCustomAlert = (title, message, emoji = '🎉') => {
    setSuccessModalTitle(title);
    setSuccessModalMsg(message);
    setSuccessModalEmoji(emoji);
    setSuccessModalVisible(true);
  };

  const handleLogin = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      showCustomAlert("Invalid Input", "Please enter a valid email address", "⚠️");
      return;
    }

    setLoading(true);

    const proceedWithLogin = async (lat = null, lng = null) => {
      const result = await requestBookingOTP(email.trim());
      setLoading(false);
      
      if (result.success) {
        navigation.navigate('OTPVerification', { email: email.trim(), lat, lng, name: '' });
      } else {
        showCustomAlert("Failed to send OTP", result.error || "Failed to send OTP. Please check your network or try again.", "⚠️");
      }
    };

    try {
      if (Platform.OS !== 'web') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({});
          await proceedWithLogin(pos.coords.latitude, pos.coords.longitude);
          return;
        }
        await proceedWithLogin(22.7196, 75.8577);
        return;
      }
    } catch (err) {
      console.log('Expo location fallback:', err?.message);
    }

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          proceedWithLogin(position.coords.latitude, position.coords.longitude);
        },
        () => {
          proceedWithLogin(22.7196, 75.8577);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } else {
      proceedWithLogin(22.7196, 75.8577);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.preScreen}>
          
          <Text style={styles.brandTitle}>Welcome back 👋</Text>
          <Text style={styles.brandTagline}>Enter your email address to continue</Text>

          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.phoneField}>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#94a3b8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[{ width: '100%', marginTop: 24 }, (!email || loading) && { opacity: 0.7 }]} 
            onPress={handleLogin}
            disabled={!email || loading}
          >
            <LinearGradient colors={['#f97316', '#e11d48']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnPrimary}>
              <Text style={styles.btnPrimaryText}>{loading ? 'Sending...' : 'Send OTP'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.legalNote}>
            By continuing, you agree to GharSeva's <Text style={{fontWeight: 'bold'}}>Terms of Service</Text> and <Text style={{fontWeight: 'bold'}}>Privacy Policy</Text>.
          </Text>

        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={successModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmEmoji}>{successModalEmoji}</Text>
            <Text style={styles.confirmTitle}>{successModalTitle}</Text>
            <Text style={styles.confirmMsg}>{successModalMsg}</Text>
            <TouchableOpacity
              style={styles.confirmBtnClose}
              onPress={() => setSuccessModalVisible(false)}
            >
              <Text style={styles.confirmBtnTextClose}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  preScreen: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  brandTagline: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 6,
  },
  fieldBlock: {
    width: '100%',
    marginTop: 22,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  phoneField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: '100%',
  },
  cc: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    paddingRight: 10,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    padding: 0, // important to remove default padding on android
  },
  btnPrimary: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#e11d48',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  legalNote: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 18,
    lineHeight: 16,
  },
  // Modal Styles
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  confirmBox: {
    width: '90%', maxWidth: 340,
    backgroundColor: '#fff', borderRadius: 16,
    padding: 24, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 15, elevation: 10,
  },
  confirmEmoji: { fontSize: 32, marginBottom: 12 },
  confirmTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 8, textAlign: 'center' },
  confirmMsg: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  confirmBtnClose: {
    width: '100%', paddingVertical: 12, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#e11d48',
  },
  confirmBtnTextClose: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
