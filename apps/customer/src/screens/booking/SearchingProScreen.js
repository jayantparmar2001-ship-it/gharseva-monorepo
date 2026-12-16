import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Animated, Easing, Alert, Platform, Modal, TouchableOpacity } from 'react-native';
import { useApp, COLORS, SPACING, API_BASE_URL } from '@gharseva/shared';

export default function SearchingProScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { fetchBookingById } = useApp();
  
  const [takingLonger, setTakingLonger] = useState(false);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    let isCancelled = false;

    // Polling logic
    const interval = setInterval(async () => {
      if (isCancelled) return;
      const booking = await fetchBookingById(bookingId);
      if (booking && booking.status !== 'SEARCHING') {
        isCancelled = true;
        clearInterval(interval);
        // The booking was accepted! Navigate to Booking Confirmed screen
        navigation.replace('BookingConfirmed', { bookingId: booking.id });
      }
    }, 3000);

    // Set flag that it is taking longer after 30 seconds
    const longerTimeout = setTimeout(() => {
      if (!isCancelled) {
        setTakingLonger(true);
      }
    }, 30000);

    // Timeout after 60 seconds
    const timeout = setTimeout(async () => {
      if (isCancelled) return;
      isCancelled = true;
      clearInterval(interval);
      try {
        await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      } catch (err) {} // Ignore error if cancel fails
      
      setShowTimeoutModal(true);
    }, 60000);

    return () => {
      isCancelled = true;
      clearInterval(interval);
      clearTimeout(timeout);
      clearTimeout(longerTimeout);
    };
  }, [bookingId, retryCount]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Animated.View style={[styles.pulseCircle, {
          transform: [{
            scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] })
          }],
          opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] })
        }]} />
        
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔍</Text>
        </View>

        <Text style={styles.title}>Finding a Professional</Text>
        {takingLonger ? (
          <Text style={styles.longerMessage}>It is taking longer than expected to accept. Please wait...</Text>
        ) : (
          <Text style={styles.subtitle}>Broadcasting your request to verified pros nearby. Please wait...</Text>
        )}
      </View>

      {/* No Pros Found custom UI modal popup */}
      <Modal
        visible={showTimeoutModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Text style={styles.modalIcon}>⚠️</Text>
            </View>
            
            <Text style={styles.modalTitle}>No Pros Found</Text>
            <Text style={styles.modalSubtitle}>
              We couldn't find a professional nearby to accept your request at this moment.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setShowTimeoutModal(false);
                  if (Platform.OS === 'web') {
                    window.location.href = '/';
                  } else {
                    navigation.reset({ index: 0, routes: [{ name: 'MainTabs', params: { screen: 'Home' } }] });
                  }
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel Request</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.retryButton]} 
                onPress={async () => {
                  setShowTimeoutModal(false);
                  setTakingLonger(false);
                  try {
                    await fetch(`${API_BASE_URL}/bookings/${bookingId}/retry`, { method: 'PATCH' });
                  } catch (err) {}
                  setRetryCount(prev => prev + 1);
                }}
              >
                <Text style={styles.retryButtonText}>Retry Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  pulseCircle: {
    position: 'absolute',
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: COLORS.primary,
  },
  iconContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.xl, zIndex: 10,
    borderWidth: 4, borderColor: '#fff',
  },
  icon: { fontSize: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  longerMessage: { fontSize: 14, color: COLORS.warning, fontWeight: '700', textAlign: 'center', lineHeight: 20 },
  
  // Custom Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFEAEA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    fontSize: 28,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
});
