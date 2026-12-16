import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ScrollView, Modal, ActivityIndicator
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS } from '@gharseva/shared';

export default function LoginScreen() {
  const { providerLogin, registerPendingProvider } = useApp();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegisteringProvider, setIsRegisteringProvider] = useState(false);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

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

  const handleProviderRegister = async () => {
    if (submittingRef.current) return;
    if (!email || !email.includes('@') || !name.trim()) {
      showCustomAlert('Invalid Inputs', 'Please enter a valid name and email address', '⚠️');
      return;
    }
    submittingRef.current = true;
    setLoading(true);
    try {
      const result = await registerPendingProvider(name.trim(), email.trim());
      if (result.success) {
        showCustomAlert(
          'Request Submitted',
          'Registration request submitted! Once approved by admin, you will receive an email with your temporary password and login details.',
          '✉️'
        );
        setIsRegisteringProvider(false);
        setEmail('');
        setName('');
      } else {
        showCustomAlert('Error', result.error || 'Failed to submit registration request.', '❌');
      }
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  const handleLogin = async () => {
    if (submittingRef.current) return;
    if (!email.trim() || !password) return;
    submittingRef.current = true;
    setLoading(true);
    try {
      const result = await providerLogin(email.trim(), password);
      if (!result.success) {
        showCustomAlert('Login Failed', result.error || 'Failed to log in as provider', '❌');
      }
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logoSection}>
            <View style={styles.logoBox}>
              <Text style={styles.logoEmoji}>🏠</Text>
            </View>
            <Text style={styles.appName}>GharSeva Pro</Text>
            <Text style={styles.tagline}>Partner portal for verified service professionals</Text>
          </View>

          <View style={styles.badges}>
            {[['✅', 'Verified Pros'], ['🛡️', 'Safe & Insured'], ['⭐', '4.9 Rating']].map(([icon, label]) => (
              <View key={label} style={styles.badge}>
                <Text style={styles.badgeIcon}>{icon}</Text>
                <Text style={styles.badgeText}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>
              {isRegisteringProvider ? 'Apply as a Service Partner' : 'Provider Sign In'}
            </Text>

            {isRegisteringProvider ? (
              <>
                <View style={styles.phoneRow}>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Provider Name"
                    placeholderTextColor={COLORS.textMuted}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>

                <View style={styles.phoneRow}>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="provider@example.com"
                    placeholderTextColor={COLORS.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <TouchableOpacity
                  style={[styles.btn, (!email || !email.includes('@') || !name.trim()) && styles.btnDisabled]}
                  onPress={handleProviderRegister}
                  disabled={!email || !email.includes('@') || !name.trim() || loading}
                >
                  <Text style={styles.btnText}>
                    {loading ? 'Submitting…' : 'Register'}
                  </Text>
                  {loading && <ActivityIndicator size="small" color="#fff" style={{ marginLeft: 8 }} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ marginTop: 12, alignItems: 'center' }}
                  onPress={() => {
                    setIsRegisteringProvider(false);
                    setEmail('');
                    setName('');
                  }}
                >
                  <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 14 }}>Already registered? Log in</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.phoneRow}>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="provider@example.com"
                    placeholderTextColor={COLORS.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    placeholderTextColor={COLORS.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity
                    style={styles.eyeIconContainer}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.btn, (!email.trim() || !password) && styles.btnDisabled]}
                  onPress={handleLogin}
                  disabled={!email.trim() || !password || loading}
                >
                  <Text style={styles.btnText}>
                    {loading ? 'Logging in…' : 'Continue →'}
                  </Text>
                  {loading && <ActivityIndicator size="small" color="#fff" style={{ marginLeft: 8 }} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ marginTop: 12, alignItems: 'center' }}
                  onPress={() => {
                    setIsRegisteringProvider(true);
                    setEmail('');
                    setName('');
                    setPassword('');
                  }}
                >
                  <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 14 }}>Register as a Service Provider</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <Text style={styles.terms}>
            By continuing, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> &{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </ScrollView>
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
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1, padding: SPACING.lg, paddingTop: SPACING.xl },
  logoSection: { alignItems: 'center', marginBottom: SPACING.xl },
  logoBox: {
    width: 80, height: 80, borderRadius: 22,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15, shadowRadius: 16, elevation: 6,
  },
  logoEmoji: { fontSize: 40 },
  appName: { fontSize: 30, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: 0.5 },
  tagline: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: SPACING.xl },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.border,
  },
  badgeIcon: { fontSize: 13 },
  badgeText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  inputSection: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.xl,
    padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.primary + '30',
    marginBottom: SPACING.md,
  },
  inputLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  phoneRow: { flexDirection: 'row', marginBottom: SPACING.md, gap: 10 },
  phoneInput: {
    flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: 14,
    fontSize: 16, fontWeight: '600', color: COLORS.textPrimary,
    borderWidth: 1, borderColor: COLORS.primary + '20',
  },
  btn: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: SPACING.md + 2, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  btnDisabled: { backgroundColor: COLORS.border, shadowOpacity: 0 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.primary + '20',
    marginBottom: SPACING.md,
  },
  passwordInput: {
    flex: 1, paddingHorizontal: SPACING.md, paddingVertical: 14,
    fontSize: 16, fontWeight: '600', color: COLORS.textPrimary,
  },
  eyeIconContainer: { padding: SPACING.md },
  eyeIcon: { fontSize: 16 },
  terms: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', lineHeight: 18 },
  termsLink: { color: COLORS.primary, fontWeight: '600' },
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  confirmBox: {
    width: '90%', maxWidth: 340,
    backgroundColor: '#fff', borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 15, elevation: 10,
  },
  confirmEmoji: { fontSize: 32, marginBottom: SPACING.sm },
  confirmTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' },
  confirmMsg: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  confirmBtnClose: {
    width: '100%', paddingVertical: 12, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary,
  },
  confirmBtnTextClose: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
