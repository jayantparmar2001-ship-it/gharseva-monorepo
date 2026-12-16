import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Modal, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useApp } from '@gharseva/shared';

export default function LoginScreen({ navigation }) {
  const { requestBookingOTP, registerCustomer } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Custom alert modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMsg, setModalMsg] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalEmoji, setModalEmoji] = useState('🎉');
  const [suggestSignup, setSuggestSignup] = useState(false);

  const showCustomAlert = (title, message, emoji = '🎉', offerSignup = false) => {
    setModalTitle(title);
    setModalMsg(message);
    setModalEmoji(emoji);
    setSuggestSignup(offerSignup);
    setModalVisible(true);
  };

  const handleRegister = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanPhone = phone.replace(/[^0-9]/g, '');

    if (!name.trim()) {
      showCustomAlert('Invalid Input', 'Please enter your full name', '⚠️');
      return;
    }
    if (!email || !emailRegex.test(email.trim())) {
      showCustomAlert('Invalid Input', 'Please enter a valid email address', '⚠️');
      return;
    }
    if (cleanPhone.length < 10) {
      showCustomAlert('Invalid Input', 'Please enter a valid 10-digit phone number', '⚠️');
      return;
    }

    setLoading(true);
    const result = await registerCustomer(name.trim(), email.trim(), cleanPhone);
    setLoading(false);

    if (result.success) {
      setIsRegistering(false);
      setName('');
      setPhone('');
      showCustomAlert(
        'Account Created',
        'Your GharSeva account has been created! Tap "Send OTP" to sign in.',
        '🎉'
      );
    } else {
      showCustomAlert('Sign Up Failed', result.error || 'Could not create your account. Please try again.', '❌');
    }
  };

  const handleLogin = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      showCustomAlert('Invalid Input', 'Please enter a valid email address', '⚠️');
      return;
    }

    setLoading(true);

    const proceedWithLogin = async (lat = null, lng = null) => {
      const result = await requestBookingOTP(email.trim());
      setLoading(false);

      if (result.success) {
        navigation.navigate('OTPVerification', { email: email.trim(), lat, lng, name: '' });
      } else {
        const errLower = (result.error || '').toLowerCase();
        const needsSignup =
          errLower.includes('sign up') ||
          errLower.includes('signup') ||
          errLower.includes('register') ||
          errLower.includes('not found');
        showCustomAlert(
          needsSignup ? 'Account Not Found' : 'Failed to send OTP',
          result.error || 'Failed to send OTP. Please check your network or try again.',
          '⚠️',
          needsSignup
        );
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

  const switchToSignup = () => {
    setModalVisible(false);
    setSuggestSignup(false);
    setIsRegistering(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.preScreen} keyboardShouldPersistTaps="handled">
          <Text style={styles.brandTitle}>
            {isRegistering ? 'Create your account ✨' : 'Welcome back 👋'}
          </Text>
          <Text style={styles.brandTagline}>
            {isRegistering
              ? 'Sign up to book trusted home services in minutes'
              : 'Enter your email address to continue'}
          </Text>

          {isRegistering && (
            <>
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <View style={styles.phoneField}>
                  <TextInput
                    style={styles.input}
                    placeholder="John Doe"
                    placeholderTextColor="#94a3b8"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Phone Number</Text>
                <View style={styles.phoneField}>
                  <Text style={styles.cc}>+91</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="9876543210"
                    placeholderTextColor="#94a3b8"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </View>
            </>
          )}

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
            style={[
              { width: '100%', marginTop: 24 },
              (isRegistering ? !name.trim() || !phone.trim() || !email || loading : !email || loading) && {
                opacity: 0.7,
              },
            ]}
            onPress={isRegistering ? handleRegister : handleLogin}
            disabled={isRegistering ? !name.trim() || !phone.trim() || !email || loading : !email || loading}
          >
            <LinearGradient
              colors={['#f97316', '#e11d48']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnPrimary}
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? (isRegistering ? 'Creating Account...' : 'Sending...') : isRegistering ? 'Sign Up' : 'Send OTP'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => setIsRegistering((prev) => !prev)}
            disabled={loading}
          >
            <Text style={styles.switchText}>
              {isRegistering ? 'Already have an account? ' : 'New to GharSeva? '}
              <Text style={styles.switchLink}>{isRegistering ? 'Sign In' : 'Sign Up'}</Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.legalNote}>
            By continuing, you agree to GharSeva's <Text style={{ fontWeight: 'bold' }}>Terms of Service</Text> and{' '}
            <Text style={{ fontWeight: 'bold' }}>Privacy Policy</Text>.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmEmoji}>{modalEmoji}</Text>
            <Text style={styles.confirmTitle}>{modalTitle}</Text>
            <Text style={styles.confirmMsg}>{modalMsg}</Text>
            {suggestSignup ? (
              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={[styles.confirmBtnSecondary, { flex: 1 }]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.confirmBtnTextSecondary}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmBtnClose, { flex: 1 }]}
                  onPress={switchToSignup}
                >
                  <Text style={styles.confirmBtnTextClose}>Sign Up Now</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.confirmBtnClose}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.confirmBtnTextClose}>OK</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  preScreen: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingVertical: 32,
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
    marginTop: 18,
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
    padding: 0,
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
  switchBtn: {
    width: '100%',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 6,
  },
  switchText: {
    fontSize: 13,
    color: '#64748b',
  },
  switchLink: {
    color: '#e11d48',
    fontWeight: '700',
  },
  legalNote: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 18,
    lineHeight: 16,
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBox: {
    width: '90%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 10,
  },
  confirmEmoji: { fontSize: 32, marginBottom: 12 },
  confirmTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 8, textAlign: 'center' },
  confirmMsg: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  modalBtnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  confirmBtnClose: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e11d48',
  },
  confirmBtnTextClose: { color: '#fff', fontWeight: '700', fontSize: 14 },
  confirmBtnSecondary: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
  },
  confirmBtnTextSecondary: { color: '#475569', fontWeight: '700', fontSize: 14 },
});
