import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Animated, Alert, Platform, TextInput
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW, useApp } from '@gharseva/shared';

function ProAvatar({ name, color, size = 56 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function BookingConfirmedScreen({ route, navigation }) {
  const { booking: initialBooking, bookingId } = route.params || {};
  const [booking, setBooking] = useState(initialBooking || null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const scaleAnim = useState(new Animated.Value(0))[0];
  const { fetchBookingById, cancelBooking, rateBooking } = useApp();
  const redirectTimerRef = useRef(null);

  const bookingStatus = booking?.status ? booking.status.toLowerCase() : '';

  useEffect(() => {
    if (!booking && bookingId) {
      fetchBookingById(bookingId).then(data => {
        if (data) setBooking(data);
      });
    }
  }, [bookingId]);

  useEffect(() => {
    if (!booking) return;
    // Spring animation for checkmark
    Animated.spring(scaleAnim, {
      toValue: 1, tension: 80, friction: 6, useNativeDriver: true,
    }).start();

    // Check if status is searching/SEARCHING (this is for instant booking search polling)
    if (bookingStatus === 'searching') {
      let isCancelled = false;
      const interval = setInterval(async () => {
        if (isCancelled) return;
        const updated = await fetchBookingById(booking.id);
        const updatedStatus = updated?.status ? updated.status.toLowerCase() : '';
        if (updated && updatedStatus !== 'searching') {
          setBooking(updated);
          clearInterval(interval);
        }
      }, 3000);

      const timeout = setTimeout(async () => {
        isCancelled = true;
        clearInterval(interval);
        await cancelBooking(booking.id);
        if (Platform.OS === 'web') {
          alert("No professional is active for now. Your request has been cancelled.");
        } else {
          Alert.alert("Timeout", "No professional is active for now. Your request has been cancelled.");
        }
        navigation.navigate('MainTabs', { screen: 'Home' });
      }, 30000);

      return () => {
        isCancelled = true;
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }

    // Auto-redirect only if active (not completed)
    if (bookingStatus === 'active' || bookingStatus === 'upcoming') {
      redirectTimerRef.current = setTimeout(() => {
        if (Platform.OS === 'web') {
          window.location.href = '/bookings';
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { screen: 'Bookings' } }],
          });
        }
      }, 3000);
      return () => {
        if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      };
    }
  }, [navigation, scaleAnim, booking?.id, bookingStatus]);

  const handleCancel = async () => {
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
    }
    
    const doCancel = async (reason) => {
      try {
        await cancelBooking(booking.id);
        const successMessage = reason 
          ? `Booking cancelled successfully.\nReason: ${reason}` 
          : "Booking cancelled successfully.";
        
        if (Platform.OS === 'web') {
          alert(successMessage);
          window.location.href = '/';
        } else {
          Alert.alert("Cancelled", successMessage);
          navigation.navigate('MainTabs', { screen: 'Home' });
        }
      } catch (err) {
        if (Platform.OS === 'web') {
          alert("Failed to cancel booking.");
        } else {
          Alert.alert("Error", "Failed to cancel booking.");
        }
      }
    };

    if (Platform.OS === 'web') {
      const reason = window.prompt(
        "Are you sure you want to cancel this booking?\n\nPlease enter a reason:\n- Change of mind\n- Pro taking too long\n- Booked by mistake\n- Other"
      );
      if (reason !== null) {
        await doCancel(reason || "No reason provided");
      } else {
        // Resume redirect timer if prompt dismissed
        if (bookingStatus === 'active' || bookingStatus === 'upcoming') {
          redirectTimerRef.current = setTimeout(() => {
            window.location.href = '/bookings';
          }, 3000);
        }
      }
    } else {
      Alert.alert(
        "Cancel Booking",
        "Select a reason to cancel this booking:",
        [
          { text: "Change of mind", onPress: () => doCancel("Change of mind") },
          { text: "Pro taking too long", onPress: () => doCancel("Pro taking too long") },
          { text: "Booked by mistake", onPress: () => doCancel("Booked by mistake") },
          { 
            text: "Keep Booking", 
            style: "cancel", 
            onPress: () => {
              if (bookingStatus === 'active' || bookingStatus === 'upcoming') {
                redirectTimerRef.current = setTimeout(() => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'MainTabs', params: { screen: 'Bookings' } }],
                  });
                }, 3000);
              }
            } 
          }
        ]
      );
    }
  };

  if (!booking) return <SafeAreaView style={styles.safe}><View style={styles.container}><Text>Loading...</Text></View></SafeAreaView>;

  const getHeaderInfo = () => {
    if (bookingStatus === 'completed') {
      return {
        title: "Job Completed!",
        subtitle: `Thank you! Your payment of ₹${booking.price} has been received.`
      };
    } else if (bookingStatus === 'active') {
      return {
        title: "Booking Confirmed!",
        subtitle: booking.pro?.name 
          ? `Your Pro (${booking.pro.name}) is on the way — arriving in ${booking.pro.eta || 'shortly'}`
          : "A verified Pro is on the way to your location!"
      };
    } else {
      const dateTimeStr = booking.scheduledDate 
        ? `Booked for ${booking.scheduledDate} at ${booking.scheduledTime}`
        : "Booked for right now (ASAP)";
      return {
        title: "Booking Confirmed!",
        subtitle: dateTimeStr
      };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Animated checkmark */}
        <Animated.View style={[styles.checkCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>

        <Text style={styles.title}>{headerInfo.title}</Text>
        <Text style={styles.subtitle}>{headerInfo.subtitle}</Text>

        {/* Booking card */}
        <View style={styles.bookingCard}>
          {/* Pro info */}
          {booking.pro ? (
            <>
              <View style={styles.proSection}>
                <ProAvatar name={booking.pro.name} color={booking.pro.color} size={52} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.proLabel}>Your Pro</Text>
                  <Text style={styles.proName}>{booking.pro.name}</Text>
                  <View style={styles.proRating}>
                    <Text style={styles.ratingText}>⭐ {booking.pro.rating ? Number(booking.pro.rating).toFixed(1) : '—'}</Text>
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✅ Verified</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.divider} />
            </>
          ) : (
            <>
              <View style={styles.proSection}>
                <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ fontSize: 24 }}>🔍</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.proLabel}>Status</Text>
                  <Text style={styles.proName}>Assigning a Pro</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>We'll notify you once confirmed</Text>
                </View>
              </View>
              <View style={styles.divider} />
            </>
          )}

          {/* Details */}
          {[
            ['🏠', 'Service', `${booking.serviceName}`],
            ['📍', 'Address', booking.address],
            ['💰', 'Amount', `₹${booking.price}`],
            ['📋', 'Booking ID', `#${String(booking.id).slice(-6).toUpperCase()}`],
          ].map(([icon, label, value]) => (
            <View key={label} style={styles.detailRow}>
              <Text style={styles.detailIcon}>{icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ETA tracker (for instant bookings) */}
        {bookingStatus === 'active' && booking.pro && (
          <View style={styles.etaTracker}>
            <View style={styles.etaDot} />
            <View style={styles.etaLine} />
            <Text style={styles.etaHome}>🏠</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.etaLabel}>Pro is arriving in</Text>
              <Text style={styles.etaTime}>{booking.pro.eta}</Text>
            </View>
          </View>
        )}

        {/* Rating option when completed */}
        {bookingStatus === 'completed' && (
          <View style={styles.ratingCard}>
            {(feedbackSubmitted || booking.proRating) ? (
              <View style={styles.feedbackSuccessContainer}>
                <Text style={styles.feedbackSuccessEmoji}>🎉</Text>
                <Text style={styles.feedbackSuccessTitle}>Rating Submitted!</Text>
                <Text style={styles.feedbackSuccessSub}>Thank you for helping us improve our services.</Text>
              </View>
            ) : (
              <>
                <Text style={styles.ratingTitleText}>How was your service?</Text>
                <Text style={styles.ratingSubtitleText}>Rate your experience with {booking.pro?.name || 'your Pro'}</Text>
                
                <View style={styles.starsContainer}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <TouchableOpacity key={n} onPress={() => setSelectedRating(n)}>
                      <Text style={{ fontSize: 36, color: n <= selectedRating ? COLORS.star : COLORS.textMuted }}>
                        {n <= selectedRating ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {selectedRating > 0 && (
                  <View style={styles.feedbackInputContainer}>
                    <TextInput
                      style={styles.feedbackInput}
                      placeholder="Write your feedback here (optional)..."
                      placeholderTextColor={COLORS.textMuted}
                      value={feedbackText}
                      onChangeText={setFeedbackText}
                      multiline
                      numberOfLines={3}
                    />
                    <TouchableOpacity 
                      style={styles.submitRatingBtn}
                      onPress={async () => {
                        await rateBooking(booking.id, selectedRating, feedbackText);
                        setFeedbackSubmitted(true);
                      }}
                    >
                      <Text style={styles.submitRatingBtnText}>Submit Feedback & Rating</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        <View style={styles.actions}>
          {/* Show cancel option during confirmation phase */}
          {(bookingStatus === 'active' || bookingStatus === 'upcoming') && (
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: COLORS.danger, shadowColor: COLORS.danger }]}
              onPress={handleCancel}>
              <Text style={styles.primaryBtnText}>Cancel Booking</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={bookingStatus === 'completed' ? styles.primaryBtn : styles.ghostBtn}
            onPress={() => {
              if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
              if (Platform.OS === 'web') {
                window.location.href = '/bookings';
              } else {
                navigation.navigate('MainTabs', { screen: 'Bookings' });
              }
            }}>
            <Text style={bookingStatus === 'completed' ? styles.primaryBtnText : styles.ghostBtnText}>
              View My Bookings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.ghostBtn}
            onPress={() => {
              if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
              if (Platform.OS === 'web') {
                window.location.href = '/';
              } else {
                navigation.navigate('MainTabs', { screen: 'Home' });
              }
            }}>
            <Text style={styles.ghostBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: SPACING.lg, alignItems: 'center', justifyContent: 'center' },
  processingContainer: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  pulseCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.bgSoft, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.xl, borderWidth: 2, borderColor: COLORS.primary,
  },
  pulseIcon: { fontSize: 32 },
  checkCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center',
    marginTop: SPACING.xl, marginBottom: SPACING.lg,
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  checkIcon: { fontSize: 40, color: '#fff', fontWeight: '900' },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  bookingCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.lg,
    width: '100%', borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
    marginBottom: SPACING.md,
  },
  proSection: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: SPACING.md },
  proLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  proName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  proRating: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  ratingText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  verifiedBadge: { backgroundColor: COLORS.accentLight, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  verifiedText: { fontSize: 11, fontWeight: '700', color: COLORS.accent },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: SPACING.md },
  detailRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 10 },
  detailIcon: { fontSize: 16, marginTop: 2 },
  detailLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  detailValue: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 1 },
  etaTracker: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.textPrimary, borderRadius: RADIUS.lg,
    padding: SPACING.md, width: '100%', marginBottom: SPACING.md,
  },
  etaDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.accent },
  etaLine: { width: 24, height: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  etaHome: { fontSize: 22 },
  etaLabel: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  etaTime: { fontSize: 18, fontWeight: '900', color: '#fff' },
  actions: { width: '100%', gap: 10, marginTop: SPACING.sm },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: SPACING.md + 2, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  ghostBtn: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  ghostBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary },
  ratingCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.lg,
    width: '100%', borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
    marginBottom: SPACING.md, alignItems: 'center'
  },
  ratingTitleText: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 4 },
  ratingSubtitleText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 },
  starsContainer: { flexDirection: 'row', gap: 10, marginVertical: SPACING.sm },
  feedbackInputContainer: { width: '100%', marginTop: SPACING.sm },
  feedbackInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: SPACING.sm, minHeight: 60, width: '100%', color: COLORS.textPrimary,
    fontSize: 14, textAlignVertical: 'top', backgroundColor: COLORS.bgSoft,
    marginBottom: SPACING.sm,
  },
  submitRatingBtn: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingVertical: 12, alignItems: 'center', width: '100%'
  },
  submitRatingBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  feedbackSuccessContainer: { alignItems: 'center', paddingVertical: SPACING.sm },
  feedbackSuccessEmoji: { fontSize: 36, marginBottom: 6 },
  feedbackSuccessTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary },
  feedbackSuccessSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
});
