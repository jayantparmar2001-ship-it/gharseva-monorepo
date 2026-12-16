import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Modal
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function GharSevaWalletScreen({ navigation }) {
  const { walletBalance, addToWallet } = useApp();
  const [customAmount, setCustomAmount] = useState('');
  const [addSuccessVisible, setAddSuccessVisible] = useState(false);
  const [addedAmount, setAddedAmount] = useState(0);

  const handleQuickSelect = (amt) => {
    setCustomAmount(amt.toString());
  };

  const handleAddMoney = () => {
    const amt = parseFloat(customAmount);
    if (isNaN(amt) || amt <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid positive amount.');
      return;
    }
    setCustomAmount('');
    navigation.navigate('PaymentScreen', { type: 'wallet', amount: amt });
  };

  const isLowBalance = walletBalance < 200;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GharSeva Wallet</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Wallet Balance Display Card */}
        <View style={[styles.balanceCard, isLowBalance && styles.balanceCardLow]}>
          <Text style={styles.balanceLabel}>Current Wallet Balance</Text>
          <Text style={styles.balanceValue}>₹{walletBalance.toFixed(2)}</Text>
          {isLowBalance && (
            <Text style={styles.lowBalanceWarning}>
              ⚠️ Balance is low. Add money to continue enjoying coin benefits.
            </Text>
          )}
        </View>

        {/* Add Money Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>Add Money to Wallet</Text>
          
          <TextInput
            style={styles.amountInput}
            value={customAmount}
            onChangeText={setCustomAmount}
            placeholder="Enter Amount (₹)"
            keyboardType="numeric"
            placeholderTextColor={COLORS.textMuted}
          />

          <View style={styles.chipsRow}>
            {[250, 500, 1000].map((amt) => (
              <TouchableOpacity
                key={amt}
                style={[styles.chip, customAmount === amt.toString() && styles.chipSelected]}
                onPress={() => handleQuickSelect(amt)}
              >
                <Text style={[styles.chipText, customAmount === amt.toString() && styles.chipTextSelected]}>
                  +₹{amt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAddMoney}>
            <Text style={styles.addBtnText}>Add to Wallet {customAmount ? `(₹${customAmount})` : ''}</Text>
          </TouchableOpacity>
        </View>

        {/* Claim Gift Card Section */}
        <TouchableOpacity style={styles.giftCardRow} onPress={() => navigation.navigate('ClaimGiftCard')}>
          <View style={styles.giftCardLeft}>
            <Text style={styles.giftCardEmoji}>🎁</Text>
            <View>
              <Text style={styles.giftCardTitle}>Claim a Gift Card</Text>
              <Text style={styles.giftCardDesc}>Redeem vouchers to add money instantly</Text>
            </View>
          </View>
          <Text style={styles.arrowIcon}>›</Text>
        </TouchableOpacity>

        {/* Info: How wallet money works */}
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>How Coin/Wallet Money works</Text>
          
          {[
            'Coins are automatically applied as direct cash discounts at checkout for all booking reservations.',
            'Refunds for booking cancellations are instantly credited back to your wallet balance without bank delays.',
            'Maintain a high balance to unlock exclusive members-only pricing and cashbacks on salon & cleaning services.'
          ].map((item, index) => (
            <View key={index} style={styles.infoRow}>
              <Text style={styles.infoBullet}>•</Text>
              <Text style={styles.infoText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Info: Using your balance for pros */}
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Using your balance</Text>
          
          {[
            'Service Professionals (Pros) check your wallet standing to prioritize and accept requests faster.',
            'Pros prefer clients with sufficient wallet money as it guarantees instant checkout completion.',
            'Allows safe, hands-free, and card-free payments when the Pro completes the job at your home.'
          ].map((item, index) => (
            <View key={index} style={styles.infoRow}>
              <Text style={styles.infoBullet}>•</Text>
              <Text style={styles.infoText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={addSuccessVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddSuccessVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🎉</Text>
            <Text style={styles.modalTitle}>Money Added!</Text>
            <Text style={styles.modalMsg}>
              ₹{addedAmount.toFixed(2)} has been added to your GharSeva Wallet successfully.
            </Text>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setAddSuccessVisible(false)}>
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
  container: { padding: SPACING.md },

  // Balance Card
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  balanceCardLow: {
    borderColor: COLORS.danger + '40',
    backgroundColor: '#FFF8F8',
  },
  balanceLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceValue: { fontSize: 36, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginVertical: 8 },
  lowBalanceWarning: { fontSize: 11, fontFamily: 'Outfit_500Medium', color: COLORS.danger, textAlign: 'center', marginTop: 4, lineHeight: 16 },

  // Add Money Section
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  sectionHeader: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#1E1F4B', marginBottom: 14 },
  amountInput: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    color: '#1E1F4B',
    marginBottom: 16,
  },
  chipsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  chip: {
    flex: 1,
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 13, fontFamily: 'Outfit_600SemiBold', color: COLORS.textSecondary },
  chipTextSelected: { color: COLORS.primary },
  addBtn: { backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  addBtnText: { color: '#ffffff', fontSize: 15, fontFamily: 'Outfit_700Bold' },

  // Gift Card Link
  giftCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  giftCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  giftCardEmoji: { fontSize: 28 },
  giftCardTitle: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: '#1E1F4B' },
  giftCardDesc: { fontSize: 11, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, marginTop: 2 },
  arrowIcon: { fontSize: 20, color: COLORS.textMuted },

  // Info details
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  infoCardTitle: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#1E1F4B', marginBottom: 12 },
  infoRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  infoBullet: { fontSize: 14, color: COLORS.primary, fontWeight: '800' },
  infoText: { flex: 1, fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 16 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxWidth: 320, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 24, alignItems: 'center', ...SHADOW.md },
  modalEmoji: { fontSize: 44, marginBottom: 12 },
  modalTitle: { fontSize: 18, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginBottom: 8 },
  modalMsg: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  modalCloseBtn: { width: '100%', paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 10, alignItems: 'center' },
  modalCloseBtnText: { color: '#ffffff', fontSize: 14, fontFamily: 'Outfit_700Bold' },
});
