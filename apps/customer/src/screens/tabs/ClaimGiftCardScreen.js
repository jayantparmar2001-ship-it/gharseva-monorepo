import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Modal, Alert
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function ClaimGiftCardScreen({ navigation }) {
  const { addToWallet } = useApp();
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successVisible, setSuccessVisible] = useState(false);
  const [successAmount, setSuccessAmount] = useState(0);

  const handleApplyCode = async () => {
    setErrorMsg('');
    const cleanCode = code.trim().toUpperCase();

    if (!cleanCode) {
      setErrorMsg('Voucher code cannot be empty.');
      return;
    }

    // Mock voucher codes validation
    let reward = 0;
    if (cleanCode === 'FREE500') {
      reward = 500;
    } else if (cleanCode === 'GIFT100') {
      reward = 100;
    } else if (cleanCode === 'WELCOME250') {
      reward = 250;
    } else {
      setErrorMsg('Invalid voucher code. Please try again.');
      return;
    }

    const res = await addToWallet(reward);
    if (res.success) {
      setSuccessAmount(reward);
      setSuccessVisible(true);
    } else {
      Alert.alert('Error', res.error || 'Failed to claim gift card.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Claim a Gift Card</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Code Input Card */}
        <View style={styles.card}>
          <Text style={styles.inputPrompt}>Enter your gift voucher code here</Text>
          
          <TextInput
            style={[styles.codeInput, errorMsg ? styles.codeInputError : null]}
            value={code}
            onChangeText={(t) => {
              setCode(t);
              setErrorMsg('');
            }}
            placeholder="e.g. FREE500"
            autoCapitalize="characters"
            placeholderTextColor={COLORS.textMuted}
          />
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {/* How it works info */}
          <Text style={styles.subHeader}>How it works</Text>
          
          {[
            'Each gift voucher code is unique and valid for a one-time claim only.',
            'Once claimed, the reward balance is instantly added to your GharSeva Wallet.',
            'Gift voucher balance is valid across all bookings and cannot be refunded or transferred to a bank account.'
          ].map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={styles.bulletSymbol}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Apply button fixed at bottom */}
      <View style={styles.footerContainer}>
        <TouchableOpacity 
          style={[styles.applyBtn, !code.trim() && styles.applyBtnDisabled]} 
          onPress={handleApplyCode}
          disabled={!code.trim()}
        >
          <Text style={styles.applyBtnText}>Apply Voucher</Text>
        </TouchableOpacity>
      </View>

      {/* Success Modal */}
      <Modal
        visible={successVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🎁✨</Text>
            <Text style={styles.modalTitle}>Voucher Applied!</Text>
            <Text style={styles.modalMsg}>
              Congratulations! Gift card claimed successfully. ₹{successAmount.toFixed(2)} has been added to your GharSeva Wallet.
            </Text>
            <TouchableOpacity 
              style={styles.modalCloseBtn} 
              onPress={() => {
                setSuccessVisible(false);
                navigation.goBack(); // Go back to Wallet screen
              }}
            >
              <Text style={styles.modalCloseBtnText}>Okay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backIcon: { fontSize: 24, color: '#1E1F4B', fontWeight: '800' },
  headerTitle: { fontSize: 18, fontFamily: 'Outfit_700Bold', color: '#1E1F4B' },
  container: { padding: SPACING.md, paddingBottom: 100 },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  inputPrompt: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: '#1E1F4B',
    marginBottom: 12,
  },
  codeInput: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    fontFamily: 'Outfit_800ExtraBold',
    color: '#1E1F4B',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 10,
  },
  codeInputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
    textAlign: 'center',
    marginBottom: 14,
  },

  subHeader: {
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    color: '#1E1F4B',
    marginTop: 20,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  bulletSymbol: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '800',
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },

  // Apply Button Fixed at Bottom
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyBtnDisabled: {
    backgroundColor: COLORS.border,
  },
  applyBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxWidth: 320, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 24, alignItems: 'center', ...SHADOW.md },
  modalEmoji: { fontSize: 44, marginBottom: 12 },
  modalTitle: { fontSize: 18, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginBottom: 8 },
  modalMsg: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  modalCloseBtn: { width: '100%', paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 10, alignItems: 'center' },
  modalCloseBtnText: { color: '#ffffff', fontSize: 14, fontFamily: 'Outfit_700Bold' },
});
