import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Platform, Modal, TextInput, ActivityIndicator, Image
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';
import Svg, { Path, Circle } from 'react-native-svg';

const STATUS_CONFIG = {
  active: { label: 'Active', bgClass: 'bg-emerald', chipClass: 'chip-green', icon: <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/> },
  in_progress: { label: 'In Progress', bgClass: 'bg-blue', chipClass: 'chip-blue', icon: <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/> },
  upcoming: { label: 'Upcoming', bgClass: 'bg-blue', chipClass: 'chip-blue', icon: <Path d="M12 7v5l3 3M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"/> },
  completed: { label: 'Completed', bgClass: 'bg-emerald', chipClass: 'chip-green', icon: <Path d="M20 6L9 17l-5-5"/> },
  cancelled: { label: 'Cancelled', bgClass: 'bg-slate', chipClass: 'chip-rose', icon: <Path d="M18 6L6 18M6 6l12 12"/> },
};

function getTileStyle(bgClass) {
  switch(bgClass) {
    case 'bg-blue': return { backgroundColor: '#dbeafe', color: '#2563eb' };
    case 'bg-emerald': return { backgroundColor: '#d1fae5', color: '#10b981' };
    case 'bg-slate': return { backgroundColor: '#f1f5f9', color: '#64748b' };
    default: return { backgroundColor: '#f1f5f9', color: '#64748b' };
  }
}

function getChipStyle(chipClass) {
  switch(chipClass) {
    case 'chip-blue': return { backgroundColor: '#eff6ff', color: '#3b82f6', borderColor: '#bfdbfe' };
    case 'chip-green': return { backgroundColor: '#f0fdf4', color: '#22c55e', borderColor: '#bbf7d0' };
    case 'chip-rose': return { backgroundColor: '#fff1f2', color: '#f43f5e', borderColor: '#fecdd3' };
    default: return { backgroundColor: '#f8fafc', color: '#64748b', borderColor: '#e2e8f0' };
  }
}

function BookingCard({ booking, onCancel, onTrack, onCompleteAndPay, existingRating, onRate }) {
  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.upcoming;
  const tileStyle = getTileStyle(sc.bgClass);
  const chipStyle = getChipStyle(sc.chipClass);
  
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showRating, setShowRating] = useState(false);

  const getFormattedDateTime = () => {
    if (booking.date && booking.time) {
      return `${booking.date} · ${booking.time}`;
    }
    if (booking.scheduledDate && booking.scheduledTime) {
      return `${booking.scheduledDate} · ${booking.scheduledTime}`;
    }
    if (booking.createdAt) {
      try {
        const dateObj = new Date(booking.createdAt);
        if (!isNaN(dateObj.getTime())) {
          const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          const timeStr = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
          return `${dateStr} · ${timeStr}`;
        }
      } catch (e) {}
    }
    return 'Today · ASAP';
  };

  return (
    <View style={styles.bookingCard}>
      {/* Booking Top */}
      <View style={styles.bookingTop}>
        <View style={[styles.tile, { backgroundColor: tileStyle.backgroundColor }]}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={tileStyle.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {sc.icon}
          </Svg>
        </View>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={styles.itemTitle} numberOfLines={1}>{booking.serviceName || 'General Service'}</Text>
          <Text style={styles.itemSub}>{getFormattedDateTime()}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: chipStyle.backgroundColor }]}>
          <Text style={[styles.chipText, { color: chipStyle.color }]}>{sc.label}</Text>
        </View>
      </View>

      {/* Divider */}
      {booking.pro ? (
        <View style={styles.proRow}>
          <View style={styles.proLeft}>
            <Image 
              source={{ uri: booking.pro.imageUrl || `https://i.pravatar.cc/150?u=${booking.pro.id || 'default'}` }} 
              style={styles.proAvatar} 
            />
            <View>
              <Text style={styles.proName}>{booking.pro.name}</Text>
              <Text style={styles.proRatingText}>⭐ {booking.pro.rating ? Number(booking.pro.rating).toFixed(1) : '4.8'} · Verified Pro</Text>
            </View>
          </View>
          <Text style={styles.bookingPrice}>
            {booking.price !== null && booking.price !== undefined ? `₹${booking.price}` : '₹--'}
          </Text>
        </View>
      ) : (
        <View style={styles.noProRow}>
          <View style={styles.noProIcon}>
            <Svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><Circle cx="9" cy="7" r="4"/><Path d="m17 8 5 5m0-5-5 5"/>
            </Svg>
          </View>
          <Text style={styles.noProText}>
            No professional assigned · {booking.price ? 'price confirmed' : 'price pending'}
          </Text>
        </View>
      )}

      {/* Actions */}
      {booking.status === 'upcoming' || booking.status === 'active' ? (
        <View style={{ marginTop: 12 }}>
          <TouchableOpacity style={styles.btnDark} onPress={() => onTrack(booking)}>
            <Svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: 6}}>
              <Path d="M12 22s7-7.58 7-12A7 7 0 0 0 5 10c0 4.42 7 12 7 12Z"/><Circle cx="12" cy="10" r="2.5"/>
            </Svg>
            <Text style={styles.btnDarkText}>Track Pro</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {booking.status === 'completed' && (
        <View style={styles.row2}>
          <TouchableOpacity style={[styles.btnOutline, { flex: 1 }]} onPress={() => onCancel(booking, true)}>
            <Text style={styles.btnOutlineText}>Book Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnPrimarySm, { flex: 1 }]} onPress={() => setShowRating(!showRating)}>
            <Text style={styles.btnPrimarySmText}>Rate & Review</Text>
          </TouchableOpacity>
        </View>
      )}

      {booking.status === 'cancelled' && (
        <View style={{ marginTop: 12 }}>
          <TouchableOpacity style={styles.btnOutline} onPress={() => onCancel(booking, true)}>
            <Text style={styles.btnOutlineText}>Rebook</Text>
          </TouchableOpacity>
        </View>
      )}

      {showRating && booking.status === 'completed' && (
        <View style={styles.ratingSection}>
          <Text style={styles.rateLabel}>Rate your experience:</Text>
          <View style={styles.rateStarsRow}>
            {[1, 2, 3, 4, 5].map(n => (
              <TouchableOpacity key={n} onPress={() => setSelectedRating(n)}>
                <Text style={{ fontSize: 26, color: n <= (existingRating?.rating || selectedRating) ? '#f59e0b' : '#cbd5e1' }}>
                  ★
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {selectedRating > 0 && !(existingRating || isSubmitted) && (
            <View style={styles.feedbackInputContainer}>
              <TextInput
                style={styles.feedbackInput}
                placeholder="Write a brief feedback..."
                value={feedbackText}
                onChangeText={setFeedbackText}
              />
              <TouchableOpacity 
                style={styles.submitRatingBtn}
                disabled={submitting}
                onPress={async () => {
                  setSubmitting(true);
                  await onRate(booking.id, selectedRating, feedbackText);
                  setSubmitting(false);
                  setIsSubmitted(true);
                }}
              >
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.submitRatingBtnText}>Submit</Text>}
              </TouchableOpacity>
            </View>
          )}
          {(existingRating || isSubmitted) && (
            <Text style={styles.ratedFeedback}>
              {existingRating?.feedback || feedbackText ? `"${existingRating?.feedback || feedbackText}"` : 'Thank you for your rating!'}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

export default function BookingsScreen({ navigation }) {
  const { getUpcomingBookings, getPastBookings, cancelBooking, completeBooking, rateBooking, fetchUserBookings, currentUser } = useApp();
  const [tab, setTab] = useState('upcoming');
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [selectedReasonOption, setSelectedReasonOption] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const upcoming = getUpcomingBookings();
  const past = getPastBookings();

  useEffect(() => {
    if (!currentUser) return;
    const hasActiveBookings = upcoming.length > 0;
    if (!hasActiveBookings) return;
    const interval = setInterval(() => {
      fetchUserBookings(currentUser.id);
    }, 4000);
    return () => clearInterval(interval);
  }, [currentUser, upcoming.length]);

  const handleRateBooking = async (bookingId, rating, feedback) => {
    try {
      await rateBooking(bookingId, rating, feedback);
    } catch (e) {
      console.error("Failed to rate booking:", e);
    }
  };

  const data = tab === 'upcoming' ? upcoming : past;

  // We are hacking the onCancel button in 'completed'/'cancelled' status to trigger a 'Book Again' navigation for this demo
  const handleAction = (booking, isRebook = false) => {
    if (isRebook) {
      navigation.navigate('ServiceOptions', { categoryId: booking.categoryId || booking.category });
      return;
    }
    // Cancel logic
    setSelectedBooking(booking);
    setCancelReason('');
    setSelectedReasonOption('');
    setSuccessMessage('');
    setCancelModalVisible(true);
  };

  const handleConfirmCancel = async () => {
    const finalReason = selectedReasonOption === 'Other' ? cancelReason : selectedReasonOption;
    if (!finalReason) {
      Alert.alert("Reason Required", "Please select a cancellation reason.");
      return;
    }
    try {
      await cancelBooking(selectedBooking.id);
      setSuccessMessage(`Booking cancelled successfully.\nReason: ${finalReason}`);
    } catch (err) {
      Alert.alert("Error", "Failed to cancel booking.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.bookingsHeader}>
        <Text style={styles.heading}>My Bookings</Text>
        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tabBtn, tab === 'upcoming' && styles.tabBtnActive]} onPress={() => setTab('upcoming')}>
            <Text style={[styles.tabBtnText, tab === 'upcoming' && styles.tabBtnTextActive]}>
              Upcoming {upcoming.length > 0 && <Text style={styles.tabCount}>{upcoming.length}</Text>}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, tab === 'past' && styles.tabBtnActive]} onPress={() => setTab('past')}>
            <Text style={[styles.tabBtnText, tab === 'past' && styles.tabBtnTextActive]}>
              Past {past.length > 0 && <Text style={styles.tabCountPast}>{past.length}</Text>}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad}>
        {data.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 80 }}>
            <Text style={{ fontSize: 40 }}>{tab === 'upcoming' ? '📅' : '📋'}</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#334155', marginTop: 12 }}>No {tab} bookings yet</Text>
          </View>
        ) : (
          data.map(b => (
            <BookingCard 
              key={b.id} 
              booking={b} 
              onCancel={handleAction} 
              onTrack={(booking) => navigation.navigate('TrackingScreen', { bookingId: booking.id })} 
              onCompleteAndPay={(booking) => navigation.navigate('PaymentScreen', { bookingId: booking.id })}
              existingRating={b.proRating ? { rating: b.proRating.rating, feedback: b.proRating.feedback } : null}
              onRate={handleRateBooking}
            />
          ))
        )}
      </ScrollView>

      {/* Cancellation Modal - kept structurally similar to preserve functionality */}
      <Modal animationType="fade" transparent={true} visible={cancelModalVisible} onRequestClose={() => setCancelModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {successMessage ? (
              <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                <View style={styles.checkCircle}>
                  <Text style={{ fontSize: 32, color: '#fff', fontWeight: '900' }}>✓</Text>
                </View>
                <Text style={{ fontSize: 20, fontWeight: '900', color: '#0f172a' }}>Booking Cancelled</Text>
                <Text style={{ textAlign: 'center', marginTop: 8, color: '#64748b' }}>{successMessage}</Text>
                <TouchableOpacity style={[styles.btnOutline, { width: '100%', marginTop: 24 }]} onPress={() => {
                  setCancelModalVisible(false);
                  setSuccessMessage('');
                  setSelectedBooking(null);
                }}>
                  <Text style={styles.btnOutlineText}>Dismiss</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Cancel Booking</Text>
                <Text style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>Please select a reason to cancel:</Text>
                {['Change of mind', 'Professional taking too long', 'Booked by mistake', 'Other'].map(opt => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.optionBtn, selectedReasonOption === opt && styles.optionBtnSelected]}
                    onPress={() => setSelectedReasonOption(opt)}
                  >
                    <View style={styles.radioButton}>
                      {selectedReasonOption === opt && <View style={styles.radioButtonSelected} />}
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: '#334155' }}>{opt}</Text>
                  </TouchableOpacity>
                ))}
                {selectedReasonOption === 'Other' && (
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter cancellation reason..."
                    value={cancelReason}
                    onChangeText={setCancelReason}
                    multiline
                  />
                )}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <TouchableOpacity style={[styles.btnOutline, { flex: 1 }]} onPress={() => setCancelModalVisible(false)}>
                    <Text style={styles.btnOutlineText}>Go Back</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btnPrimarySm, { flex: 1, backgroundColor: '#e11d48' }]} onPress={handleConfirmCancel}>
                    <Text style={styles.btnPrimarySmText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  bookingsHeader: {
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  heading: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  tabBtn: {
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: '#0f172a',
  },
  tabBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#94a3b8',
  },
  tabBtnTextActive: {
    color: '#0f172a',
  },
  tabCount: {
    color: '#e11d48',
  },
  tabCountPast: {
    color: '#94a3b8',
  },
  pad: {
    padding: 20,
    paddingTop: 16,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 12,
  },
  bookingTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 2,
  },
  itemSub: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  proRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    borderStyle: 'dashed',
  },
  proLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
  },
  proName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  proRatingText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  bookingPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  noProRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    borderStyle: 'dashed',
  },
  noProIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noProText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  row2: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  btnDark: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 16,
    width: '100%',
  },
  btnDarkText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  btnOutline: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    paddingVertical: 14,
    borderRadius: 16,
    width: '100%',
  },
  btnOutlineText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  btnPrimarySm: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e11d48',
    paddingVertical: 14,
    borderRadius: 16,
    width: '100%',
  },
  btnPrimarySmText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  
  ratingSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  rateLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 8,
  },
  rateStarsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  feedbackInputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  feedbackInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 13,
  },
  submitRatingBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  submitRatingBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  ratedFeedback: {
    fontSize: 13,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 12,
  },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'center', alignItems: 'center', padding: 20
  },
  modalContent: {
    backgroundColor: '#fff', borderRadius: 24, padding: 24,
    width: '100%', maxWidth: 400,
  },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16,
    borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 8,
  },
  optionBtnSelected: { borderColor: '#0f172a', backgroundColor: '#f8fafc' },
  radioButton: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center'
  },
  radioButtonSelected: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#0f172a' },
  textInput: {
    borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 16,
    padding: 16, minHeight: 80, marginTop: 8,
    color: '#0f172a', fontSize: 14, textAlignVertical: 'top',
    backgroundColor: '#f8fafc'
  },
  checkCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  }
});
