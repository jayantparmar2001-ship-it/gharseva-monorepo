import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@gharseva/shared';

export default function OTPVerificationScreen({ route, navigation }) {
  const { email, phone, lat, lng, name } = route.params || {};
  const { currentUser, verifyBookingOTP, requestBookingOTP } = useApp();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(28); 
  const inputRefs = useRef([]);

  // Custom alert modal states
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalMsg, setSuccessModalMsg] = useState('');
  const [successModalTitle, setSuccessModalTitle] = useState('');
  const [successModalEmoji, setSuccessModalEmoji] = useState('⚠️');

  const showCustomAlert = (title, message, emoji = '⚠️') => {
    setSuccessModalTitle(title);
    setSuccessModalMsg(message);
    setSuccessModalEmoji(emoji);
    setSuccessModalVisible(true);
  };

  const targetEmail = currentUser?.email || email;
  const displayEmail = targetEmail;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft]);

  const handleOtpChange = (text, index) => {
    const digits = text.replace(/[^0-9]/g, '');
    if (digits.length > 1) {
      const newOtp = [...otp];
      for (let i = 0; i < 6 && i < digits.length; i++) {
        newOtp[i] = digits[i];
      }
      setOtp(newOtp);
      const focusIdx = Math.min(digits.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    if (/^[0-9]$/.test(text) || text === '') {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      if (text !== '' && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      showCustomAlert('Invalid OTP', 'Please enter a valid 6-digit OTP code.');
      return;
    }

    if (!targetEmail) {
      showCustomAlert("Error", "No verification target provided");
      return;
    }

    setLoading(true);
    const result = await verifyBookingOTP(targetEmail, otpString, lat, lng, name);
    setLoading(false);
    
    if (result.success) {
      // App.js navigation will automatically switch to MainTabs because currentUser is now set!
    } else {
      showCustomAlert('Verification Failed', result.error || 'Invalid OTP');
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;
    setLoading(true);
    const result = await requestBookingOTP(targetEmail);
    setLoading(false);
    if (result.success) {
      setTimeLeft(28);
    } else {
      showCustomAlert('Error', 'Failed to resend OTP. Please try again.');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isComplete = otp.every(digit => digit !== '');

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.preScreen}>
          
          <Text style={styles.brandTitle}>Verify your email</Text>
          <Text style={styles.brandTagline}>We've sent a 6-digit code to {displayEmail}</Text>

          <View style={styles.otpBoxes}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={el => inputRefs.current[index] = el}
                style={[styles.otpInput, digit !== '' && styles.otpInputFilled]}
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          <TouchableOpacity onPress={handleResend} disabled={timeLeft > 0}>
            <Text style={[styles.resendLink, timeLeft === 0 && { color: '#e11d48' }]}>
              {timeLeft > 0 ? `Resend code in ${formatTime(timeLeft)}` : 'Resend code now'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[{ width: '100%', marginTop: 24 }, (!isComplete || loading) && { opacity: 0.7 }]} 
            onPress={handleVerify} 
            disabled={!isComplete || loading}
          >
            <LinearGradient colors={['#f97316', '#e11d48']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnPrimary}>
              <Text style={styles.btnPrimaryText}>{loading ? 'Verifying...' : 'Verify & Continue'}</Text>
            </LinearGradient>
          </TouchableOpacity>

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
  otpBoxes: {
    flexDirection: 'row',
    gap: 8, // reduced gap to fit 6 boxes
    marginTop: 32,
    width: '100%',
    justifyContent: 'center',
  },
  otpInput: {
    width: 45, // slightly smaller width for 6 boxes
    height: 55,
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  otpInputFilled: {
    backgroundColor: '#fff',
    borderColor: '#e11d48',
  },
  resendLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 24,
    alignSelf: 'center',
    width: '100%',
    textAlign: 'center'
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
