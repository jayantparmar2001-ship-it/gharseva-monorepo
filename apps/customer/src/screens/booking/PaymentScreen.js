import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Platform, Alert, TextInput, KeyboardAvoidingView, Image
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW, useApp, API_BASE_URL, PaymentScreenSkeleton } from '@gharseva/shared';

export default function PaymentScreen({ route, navigation }) {
  const { bookingId, booking: initialBooking, type, amount } = route.params || {};
  const [booking, setBooking] = useState(initialBooking || null);
  const [processing, setProcessing] = useState(false);
  const { fetchBookingById, addToWallet, walletBalance } = useApp();

  // Payment States
  const [selectedMethod, setSelectedMethod] = useState('card'); // 'card', 'upi', 'netbanking'
  const [selectedUpiApp, setSelectedUpiApp] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState(null);
  const [searchBankQuery, setSearchBankQuery] = useState('');

  // Card Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState({});

  const isWallet = type === 'wallet';
  const amountToPay = isWallet ? parseFloat(amount) : (booking?.price || 0);

  useEffect(() => {
    if (!isWallet && !booking && bookingId) {
      fetchBookingById(bookingId).then(data => {
        if (data) setBooking(data);
      });
    }
  }, [bookingId, isWallet]);

  // Input Formatting Helpers
  const handleCardNumberChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '');
    let formatted = '';
    for (let i = 0; i < clean.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += clean[i];
    }
    setCardNumber(formatted);
    setErrors(prev => ({ ...prev, cardNumber: '' }));
  };

  const handleExpiryChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '');
    let formatted = '';
    if (clean.length > 0) {
      formatted += clean.substring(0, 2);
      if (clean.length > 2) {
        formatted += '/' + clean.substring(2, 4);
      }
    }
    setExpiry(formatted);
    setErrors(prev => ({ ...prev, expiry: '' }));
  };

  const handleCvvChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '').substring(0, 3);
    setCvv(clean);
    setErrors(prev => ({ ...prev, cvv: '' }));
  };

  const getCardType = () => {
    const cleanNum = cardNumber.replace(/\s/g, '');
    if (cleanNum.startsWith('4')) return 'VISA';
    if (cleanNum.startsWith('5')) return 'MASTERCARD';
    return 'CREDIT';
  };

  const handlePay = async () => {
    // 1. Validation
    if (selectedMethod === 'card') {
      const newErrors = {};
      if (!cardName.trim()) newErrors.cardName = 'Cardholder name is required';
      
      const numClean = cardNumber.replace(/\s/g, '');
      if (numClean.length !== 16) newErrors.cardNumber = 'Requires a valid 16-digit card number';
      
      if (expiry.length !== 5) {
        newErrors.expiry = 'Requires MM/YY';
      } else {
        const [month, year] = expiry.split('/').map(Number);
        if (month < 1 || month > 12) newErrors.expiry = 'Invalid month';
      }
      
      if (cvv.length !== 3) newErrors.cvv = 'Requires 3-digit CVV';

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
    } else if (selectedMethod === 'upi') {
      if (!selectedUpiApp && !upiId.trim()) {
        if (Platform.OS === 'web') {
          alert("Please select a UPI App or enter a UPI ID.");
        } else {
          Alert.alert("Selection Required", "Please select a UPI App or enter a UPI ID.");
        }
        return;
      }
    } else if (selectedMethod === 'netbanking') {
      if (!selectedBank) {
        if (Platform.OS === 'web') {
          alert("Please select your bank.");
        } else {
          Alert.alert("Selection Required", "Please select your bank.");
        }
        return;
      }
    }

    setProcessing(true);
    setTimeout(async () => {
      setProcessing(false);
      try {
        if (isWallet) {
          await addToWallet(amountToPay);
          if (Platform.OS === 'web') {
            alert(`₹${amountToPay} added to your wallet successfully!`);
          } else {
            Alert.alert("Success", `₹${amountToPay} added to your wallet successfully!`);
          }
          navigation.navigate('GharSevaWallet');
        } else if (booking) {
          if (selectedMethod === 'wallet') {
            await addToWallet(-amountToPay);
          }
          navigation.replace('BookingConfirmed', { bookingId: booking.id });
        }
      } catch (err) {
        console.error("Dummy payment error:", err);
      }
    }, 1500);
  };

  if (!isWallet && !booking) return <PaymentScreenSkeleton />;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Top Payment Summary Bar */}
          <View style={styles.summaryBanner}>
            <Text style={styles.summaryLabel}>{isWallet ? 'ADD TO WALLET' : 'AMOUNT DUE'}</Text>
            <Text style={styles.summaryAmount}>₹{amountToPay.toFixed(2)}</Text>
            <Text style={styles.summarySub}>{isWallet ? 'GharSeva Wallet Top-Up' : `${booking?.serviceName || 'General'} Home Service`}</Text>
          </View>

          {/* Payment Method Selector Tabs */}
          <View style={styles.methodTabs}>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'card' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('card')}
            >
              <Text style={[styles.tabText, selectedMethod === 'card' && styles.tabTextActive]}>💳 Card</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'upi' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('upi')}
            >
              <Text style={[styles.tabText, selectedMethod === 'upi' && styles.tabTextActive]}>📱 UPI</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'netbanking' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('netbanking')}
            >
              <Text style={[styles.tabText, selectedMethod === 'netbanking' && styles.tabTextActive]}>🏛️ Netbanking</Text>
            </TouchableOpacity>
            {!isWallet && (
              <TouchableOpacity 
                style={[styles.tabBtn, selectedMethod === 'wallet' && styles.tabBtnActive]} 
                onPress={() => setSelectedMethod('wallet')}
              >
                <Text style={[styles.tabText, selectedMethod === 'wallet' && styles.tabTextActive]}>👛 Wallet</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Card Form & 3D Preview */}
          {selectedMethod === 'card' && (
            <View style={styles.cardSection}>
              {/* Premium 3D Card Graphic */}
              <View style={styles.cardPreview}>
                <View style={styles.cardPreviewHeader}>
                  <Text style={styles.cardPreviewLogo}>GharSeva Pay</Text>
                  <Text style={styles.cardPreviewType}>{getCardType()}</Text>
                </View>
                
                <Text style={styles.cardPreviewChip}>🪙</Text>
                
                <Text style={styles.cardPreviewNumber}>
                  {cardNumber || '•••• •••• •••• ••••'}
                </Text>
                
                <View style={styles.cardPreviewFooter}>
                  <View>
                    <Text style={styles.cardPreviewMetaLabel}>CARDHOLDER</Text>
                    <Text style={styles.cardPreviewMetaVal}>{cardName.toUpperCase() || 'JOHN DOE'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.cardPreviewMetaLabel}>EXPIRES</Text>
                    <Text style={styles.cardPreviewMetaVal}>{expiry || 'MM/YY'}</Text>
                  </View>
                </View>
              </View>

              {/* Form Input Fields */}
              <View style={styles.formCard}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Cardholder Name</Text>
                  <TextInput
                    style={[styles.input, errors.cardName && styles.inputError]}
                    value={cardName}
                    onChangeText={(t) => { setCardName(t); setErrors(prev => ({ ...prev, cardName: '' })); }}
                    placeholder="e.g. John Doe"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {errors.cardName && <Text style={styles.errorText}>{errors.cardName}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <TextInput
                    style={[styles.input, errors.cardNumber && styles.inputError]}
                    value={cardNumber}
                    onChangeText={handleCardNumberChange}
                    placeholder="0000 0000 0000 0000"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="numeric"
                    maxLength={19}
                  />
                  {errors.cardNumber && <Text style={styles.errorText}>{errors.cardNumber}</Text>}
                </View>

                <View style={styles.rowInputs}>
                  <View style={[styles.inputGroup, { flex: 1.2 }]}>
                    <Text style={styles.inputLabel}>Expiry Date</Text>
                    <TextInput
                      style={[styles.input, errors.expiry && styles.inputError]}
                      value={expiry}
                      onChangeText={handleExpiryChange}
                      placeholder="MM/YY"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                      maxLength={5}
                    />
                    {errors.expiry && <Text style={styles.errorText}>{errors.expiry}</Text>}
                  </View>
                  
                  <View style={[styles.inputGroup, { flex: 0.8 }]}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      style={[styles.input, errors.cvv && styles.inputError]}
                      value={cvv}
                      onChangeText={handleCvvChange}
                      placeholder="•••"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                      secureTextEntry
                      maxLength={3}
                    />
                    {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* UPI Apps Selector */}
          {selectedMethod === 'upi' && (
            <View style={styles.alternativeCard}>
              <Text style={styles.altTitle}>UPI QR & Apps</Text>
              <Text style={styles.altDesc}>Pay instantly using any UPI app (Google Pay, PhonePe, Paytm, or BHIM).</Text>
              
              <View style={styles.upiGrid}>
                {[
                  { name: 'Google Pay', logo: 'https://logo.clearbit.com/pay.google.com' },
                  { name: 'PhonePe', logo: 'https://img.icons8.com/color/96/phonepe.png' },
                  { name: 'Paytm', logo: 'https://logo.clearbit.com/paytm.com' },
                  { name: 'BHIM UPI', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png' }
                ].map(app => (
                  <TouchableOpacity 
                    key={app.name} 
                    style={[
                      styles.upiItem, 
                      selectedUpiApp === app.name && styles.upiItemSelected
                    ]}
                    onPress={() => {
                      setSelectedUpiApp(app.name);
                      setUpiId(''); // Clear VPA when selecting app
                    }}
                  >
                    <Image source={{ uri: app.logo }} style={styles.upiLogo} resizeMode="contain" />
                    <Text style={styles.upiLabel}>{app.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionDividerText}>OR PAY USING UPI ID</Text>
              
              <View style={styles.upiIdGroup}>
                <TextInput
                  style={[styles.input, upiId.trim().length > 0 && styles.upiIdInputActive]}
                  placeholder="Enter UPI ID (e.g. username@bank)"
                  placeholderTextColor={COLORS.textMuted}
                  value={upiId}
                  onChangeText={(t) => {
                    setUpiId(t);
                    setSelectedUpiApp(null); // Clear selected app when typing
                  }}
                  autoCapitalize="none"
                />
              </View>
            </View>
          )}

          {/* Netbanking Selector */}
          {selectedMethod === 'netbanking' && (
            <View style={styles.alternativeCard}>
              <Text style={styles.altTitle}>Popular Banks</Text>
              <Text style={styles.altDesc}>Choose your bank to complete the payment transaction securely.</Text>
              
              <View style={styles.bankGrid}>
                {[
                  { name: 'SBI', fullName: 'State Bank of India', logo: 'https://logo.clearbit.com/sbi.co.in' },
                  { name: 'HDFC', fullName: 'HDFC Bank', logo: 'https://logo.clearbit.com/hdfcbank.com' },
                  { name: 'ICICI', fullName: 'ICICI Bank', logo: 'https://logo.clearbit.com/icicibank.com' },
                  { name: 'Axis', fullName: 'Axis Bank', logo: 'https://logo.clearbit.com/axisbank.com' },
                  { name: 'Kotak', fullName: 'Kotak Bank', logo: 'https://logo.clearbit.com/kotak.com' }
                ].map(bank => (
                  <TouchableOpacity 
                    key={bank.name} 
                    style={[
                      styles.bankGridItem, 
                      selectedBank === bank.fullName && styles.bankGridItemSelected
                    ]}
                    onPress={() => setSelectedBank(bank.fullName)}
                  >
                    <Image source={{ uri: bank.logo }} style={styles.bankLogo} resizeMode="contain" />
                    <Text style={styles.bankGridLabel}>{bank.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionDividerText}>ALL OTHER BANKS</Text>
              
              <View style={styles.searchBarContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="🔍 Search other banks..."
                  placeholderTextColor={COLORS.textMuted}
                  value={searchBankQuery}
                  onChangeText={setSearchBankQuery}
                />
              </View>

              {searchBankQuery.trim().length > 0 && (
                <View style={styles.searchResultsList}>
                  {['Bank of Baroda', 'Punjab National Bank', 'Canara Bank', 'Union Bank of India', 'IndusInd Bank', 'Yes Bank']
                    .filter(b => b.toLowerCase().includes(searchBankQuery.toLowerCase()))
                    .map(b => (
                      <TouchableOpacity 
                        key={b} 
                        style={[
                          styles.searchResultItem,
                          selectedBank === b && styles.searchResultItemSelected
                        ]}
                        onPress={() => {
                          setSelectedBank(b);
                          setSearchBankQuery('');
                        }}
                      >
                        <Text style={styles.searchResultText}>{b}</Text>
                        {selectedBank === b && <Text style={styles.searchResultCheck}>✓</Text>}
                      </TouchableOpacity>
                    ))}
                </View>
              )}

              {selectedBank && (
                <View style={styles.selectedBankBadge}>
                  <Text style={styles.selectedBankText}>Selected Bank: <Text style={{ fontWeight: '800' }}>{selectedBank}</Text></Text>
                </View>
              )}
            </View>
          )}

          {/* Wallet Balance Info Card */}
          {selectedMethod === 'wallet' && (
            <View style={styles.walletCard}>
              <Text style={styles.walletTitle}>GharSeva Pay (Wallet)</Text>
              <View style={styles.walletRow}>
                <Text style={styles.walletLabel}>Available Balance:</Text>
                <Text style={styles.walletValue}>₹{walletBalance.toFixed(2)}</Text>
              </View>
              <View style={styles.walletRow}>
                <Text style={styles.walletLabel}>Amount to Deduct:</Text>
                <Text style={[styles.walletValue, { color: COLORS.danger }]}>- ₹{amountToPay.toFixed(2)}</Text>
              </View>
              <View style={styles.walletDivider} />
              {walletBalance >= amountToPay ? (
                <View style={styles.walletRow}>
                  <Text style={styles.walletLabel}>New Balance:</Text>
                  <Text style={[styles.walletValue, { color: COLORS.success }]}>
                    ₹{(walletBalance - amountToPay).toFixed(2)}
                  </Text>
                </View>
              ) : (
                <View style={styles.insufficientContainer}>
                  <Text style={styles.insufficientText}>
                    ⚠️ Insufficient funds in your GharSeva Wallet. Please top up your wallet or choose another payment method.
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Secure Checkout Pay Button */}
          <TouchableOpacity 
            style={[
              styles.payBtn,
              ((selectedMethod === 'upi' && !selectedUpiApp && !upiId.trim()) ||
              (selectedMethod === 'netbanking' && !selectedBank) ||
              (selectedMethod === 'wallet' && walletBalance < amountToPay)) && styles.payBtnDisabled
            ]} 
            onPress={handlePay} 
            disabled={processing || (selectedMethod === 'wallet' && walletBalance < amountToPay)}
          >
            {processing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payBtnText}>🔒 Pay Securely (₹{amountToPay.toFixed(2)})</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  scrollContainer: { padding: SPACING.md, paddingBottom: 40 },

  // Summary Banner
  summaryBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  summaryLabel: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: COLORS.textMuted, letterSpacing: 1 },
  summaryAmount: { fontSize: 38, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginVertical: 6, fontWeight: '900' },
  summarySub: { fontSize: 13, fontFamily: 'Outfit_500Medium', color: COLORS.textSecondary },

  // Method Selection Tabs
  methodTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabText: {
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  tabTextActive: {
    color: COLORS.primary,
  },

  // Credit Card Preview
  cardPreview: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    aspectRatio: 1.58, // Standard credit card ratio
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  cardPreviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPreviewLogo: { color: '#ffffff', fontSize: 14, fontFamily: 'Outfit_700Bold', letterSpacing: 0.5, fontWeight: '800' },
  cardPreviewType: { color: '#FFD700', fontSize: 14, fontFamily: 'Outfit_800ExtraBold', fontWeight: '900', letterSpacing: 1 },
  cardPreviewChip: { fontSize: 32, marginVertical: 4 },
  cardPreviewNumber: {
    color: '#ffffff',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 2.5,
    marginVertical: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    fontWeight: '700',
  },
  cardPreviewFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardPreviewMetaLabel: { color: '#ffffff80', fontSize: 8, fontFamily: 'Outfit_500Medium', letterSpacing: 0.5, marginBottom: 2 },
  cardPreviewMetaVal: { color: '#ffffff', fontSize: 12, fontFamily: 'Outfit_600SemiBold', letterSpacing: 0.5 },

  // Card form card
  cardSection: { marginBottom: SPACING.md },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: COLORS.textSecondary, marginBottom: 6, fontWeight: '700' },
  input: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    color: '#1E1F4B',
  },
  inputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 11, fontFamily: 'Outfit_600SemiBold', marginTop: 4 },
  rowInputs: { flexDirection: 'row', gap: 14 },

  // Alternative payment views
  alternativeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  altTitle: { fontSize: 16, fontFamily: 'Outfit_700Bold', color: '#1E1F4B', fontWeight: '800' },
  altDesc: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, marginTop: 4, marginBottom: 20, lineHeight: 18 },
  
  // UPI styles
  upiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  upiItem: {
    width: '48%',
    backgroundColor: COLORS.bgSoft,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  upiItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  upiLogo: { width: 50, height: 26, marginBottom: 8 },
  upiLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B', fontWeight: '700' },
  sectionDividerText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '800',
    textAlign: 'center',
    marginVertical: 18,
    letterSpacing: 1,
  },
  upiIdGroup: { marginBottom: 8 },
  upiIdInputActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  // Netbanking styles
  bankGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  bankGridItem: {
    width: '31%',
    backgroundColor: COLORS.bgSoft,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  bankGridItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  bankLogo: { width: 30, height: 30, marginBottom: 8, borderRadius: 15 },
  bankGridLabel: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B', fontWeight: '700' },
  
  searchBarContainer: { marginBottom: SPACING.md },
  searchInput: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: '#1E1F4B',
  },
  searchResultsList: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.bgSoft,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  searchResultItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchResultItemSelected: {
    backgroundColor: COLORS.primaryLight,
  },
  searchResultText: { fontSize: 13, color: '#1E1F4B', fontWeight: '600' },
  searchResultCheck: { color: COLORS.primary, fontWeight: '800' },
  selectedBankBadge: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  selectedBankText: { fontSize: 13, color: COLORS.primary },

  // Pay button
  payBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
    ...SHADOW.sm,
  },
  payBtnDisabled: {
    backgroundColor: COLORS.textMuted,
    opacity: 0.6,
  },
  payBtnText: { color: '#ffffff', fontSize: 16, fontFamily: 'Outfit_700Bold', fontWeight: '900' },
  walletCard: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  walletTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  walletRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  walletLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  walletValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  walletDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  insufficientContainer: {
    backgroundColor: '#FFF0F0',
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.danger + '20',
  },
  insufficientText: {
    fontSize: 12,
    color: COLORS.danger,
    lineHeight: 16,
  },
});
