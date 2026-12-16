import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, PanResponder, TouchableOpacity, Dimensions } from 'react-native';
import { COLORS, RADIUS, SPACING, SHADOW } from '@gharseva/shared';

const { height } = Dimensions.get('window');
const MIN_HEIGHT = 200;
const MAX_HEIGHT = 400;

export default function BookingBottomSheet({ booking, eta, distance, onCancel, onCall, onChat }) {
  const panY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (e, gestureState) => {
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (e, gestureState) => {
        if (gestureState.dy > 50) {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY: panY }] }]} {...panResponder.panHandlers}>
      <View style={styles.handleBar} />

      <View style={styles.header}>
        <Text style={styles.statusText}>Arriving Soon</Text>
        {eta ? <Text style={styles.etaText}>{eta} min • {distance} km away</Text> : <Text style={styles.etaText}>Calculating...</Text>}
      </View>

      {booking?.startOtp && (
        <View style={styles.otpCard}>
          <Text style={styles.otpLabel}>Start OTP:</Text>
          <Text style={styles.otpValue}>{booking.startOtp}</Text>
        </View>
      )}

      <View style={styles.proRow}>
        <View style={[styles.proAvatar, { backgroundColor: booking?.pro?.color || COLORS.primary }]}>
          <Text style={styles.proAvatarText}>
            {booking?.pro?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'PR'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.proName}>{booking?.pro?.name}</Text>
          <Text style={styles.proService}>{booking?.serviceName}</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>⭐ {booking?.pro?.rating}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onCall}>
          <Text style={styles.actionIcon}>📞</Text>
          <Text style={styles.actionText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={onChat}>
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionText}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FFF0F0' }]} onPress={onCancel}>
          <Text style={[styles.actionText, { color: COLORS.danger }]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOW.lg,
    elevation: 20,
    minHeight: MIN_HEIGHT,
  },
  handleBar: {
    width: 40,
    height: 5,
    backgroundColor: '#ccc',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  statusText: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  etaText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontWeight: '600',
  },
  otpCard: {
    backgroundColor: '#EEF0FF',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  otpLabel: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
  },
  otpValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 2,
  },
  proRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSoft,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  proAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  proAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  proName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  proService: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.md,
  },
  ratingText: {
    fontWeight: '700',
    color: '#FF8F00',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgSoft,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  actionIcon: {
    fontSize: 18,
  },
  actionText: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
