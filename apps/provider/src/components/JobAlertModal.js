import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@gharseva/shared';

const { width } = Dimensions.get('window');

export default function JobAlertModal({ visible, booking, onAccept, onDecline, loading = false }) {
  if (!booking) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.alertIcon}>🚨</Text>
            <Text style={styles.title}>New Job Available!</Text>
          </View>

          <View style={styles.detailsBox}>
            <Text style={styles.serviceName}>Service: {booking.categoryId} / {booking.serviceId}</Text>
            <Text style={styles.price}>Amount: ₹{booking.price}</Text>
            <Text style={styles.date}>
              When: {booking.scheduledDate ? `${booking.scheduledDate} at ${booking.scheduledTime}` : 'ASAP'}
            </Text>
            <Text style={styles.address}>Location: {booking.address}</Text>
            <Text style={styles.privacyNote}>* Full address, email, and phone will be revealed upon acceptance</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.declineBtn, loading && styles.btnDisabled]}
              onPress={onDecline}
              disabled={loading}
            >
              <Text style={styles.declineText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.acceptBtn, loading && styles.btnDisabled]}
              onPress={onAccept}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.acceptText}>Accepting...</Text>
                </View>
              ) : (
                <Text style={styles.acceptText}>Accept Job</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.85,
    maxWidth: 420,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: { alignItems: 'center', marginBottom: SPACING.lg },
  alertIcon: { fontSize: 40, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  detailsBox: {
    backgroundColor: COLORS.bgSoft,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  serviceName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  price: { fontSize: 18, fontWeight: '900', color: COLORS.success, marginBottom: 6 },
  date: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 6 },
  address: { fontSize: 14, color: COLORS.textPrimary, marginBottom: 12 },
  privacyNote: { fontSize: 10, color: COLORS.textMuted, fontStyle: 'italic' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.md },
  declineBtn: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  declineText: { color: COLORS.textSecondary, fontWeight: '700' },
  acceptBtn: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  acceptText: { color: '#fff', fontWeight: '800' },
  btnDisabled: { opacity: 0.65 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
