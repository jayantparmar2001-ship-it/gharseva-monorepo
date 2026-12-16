import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TextInput,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW, showAlert } from '@gharseva/shared';

export default function AdminLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if already logged in as admin
    const checkStatus = async () => {
      const logged = await AsyncStorage.getItem('@adminLoggedIn');
      if (logged === 'true') {
        navigation.replace('AdminDashboard');
      }
    };
    checkStatus();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert('Error', 'Please fill in both email and password.');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      setLoading(false);
      if (email.toLowerCase() === 'admin@servicehub.com' && password === 'admin') {
        await AsyncStorage.setItem('@adminLoggedIn', 'true');
        navigation.replace('AdminDashboard');
      } else {
        showAlert('Login Failed', 'Invalid administrator email or password.');
      }
    }, 500);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.loginCard}>
          {/* Logo brand */}
          <View style={styles.logoRow}>
            <View style={styles.brandBox}>
              <Text style={styles.brandLogoLetter}>S</Text>
            </View>
            <Text style={styles.brandName}>ServiceHub</Text>
          </View>

          <Text style={styles.title}>Admin Portal</Text>
          <Text style={styles.subTitle}>Log in with your administrator credentials</Text>

          {/* Form */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="admin@servicehub.com"
              placeholderTextColor={ADMIN_COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={ADMIN_COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginText}>Sign In</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bgSoft,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  loginCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 30,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  brandBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoLetter: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
    marginLeft: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
  },
  loginBtn: {
    backgroundColor: ADMIN_COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 10,
    ...SHADOW.sm,
  },
  loginText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    marginTop: 16,
  },
  cancelText: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '600',
  },
});
