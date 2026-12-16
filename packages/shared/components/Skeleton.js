import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, SafeAreaView } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from './theme';

export function Skeleton({ width, height, borderRadius = 4, style }) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.75,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 650,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function CategoryGridSkeleton() {
  const dummyItems = Array.from({ length: 4 });
  return (
    <View style={styles.tileGrid}>
      {dummyItems.map((_, index) => (
        <View key={index} style={styles.tile}>
          <Skeleton width={52} height={52} borderRadius={14} style={{ marginBottom: 8 }} />
          <Skeleton width="75%" height={16} borderRadius={4} style={{ marginBottom: 8 }} />
          <Skeleton width="45%" height={12} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

export function ServiceOptionsSkeleton() {
  const dummyCards = Array.from({ length: 3 });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Header Skeleton */}
      <View style={styles.header}>
        <Skeleton width={20} height={20} borderRadius={10} />
        <Skeleton width={44} height={44} borderRadius={12} />
        <View style={{ flex: 1, gap: 6 }}>
          <Skeleton width="55%" height={18} borderRadius={4} />
          <Skeleton width="85%" height={12} borderRadius={4} />
        </View>
      </View>

      {/* ETA bar Skeleton */}
      <View style={styles.etaBar}>
        <Skeleton width="65%" height={14} borderRadius={4} style={{ backgroundColor: COLORS.accent + '25' }} />
      </View>

      {/* Cards List Skeleton */}
      <View style={styles.list}>
        <Skeleton width="35%" height={14} borderRadius={4} style={{ marginBottom: SPACING.md }} />
        {dummyCards.map((_, index) => (
          <View key={index} style={styles.serviceCard}>
            {/* Left side */}
            <View style={{ flex: 1, paddingRight: SPACING.sm, gap: 8 }}>
              <Skeleton width="65%" height={16} borderRadius={4} />
              <Skeleton width="95%" height={12} borderRadius={4} />
              <Skeleton width="80%" height={12} borderRadius={4} />
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                <Skeleton width={32} height={18} borderRadius={9} />
                <Skeleton width={32} height={18} borderRadius={9} />
              </View>
            </View>
            {/* Right side */}
            <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', minHeight: 72 }}>
              <View style={{ gap: 4, alignItems: 'flex-end' }}>
                <Skeleton width={55} height={20} borderRadius={4} />
                <Skeleton width={30} height={10} borderRadius={4} />
              </View>
              <Skeleton width={64} height={32} borderRadius={RADIUS.md} />
            </View>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

export function PaymentScreenSkeleton() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={{ flex: 1, padding: SPACING.xl, justifyContent: 'center', gap: SPACING.md }}>
        <View style={{ alignItems: 'center', gap: 8, marginBottom: SPACING.lg }}>
          <Skeleton width="60%" height={24} borderRadius={4} />
          <Skeleton width="85%" height={14} borderRadius={4} />
        </View>

        <View style={{
          backgroundColor: COLORS.bgSoft, padding: SPACING.xl, borderRadius: RADIUS.lg,
          alignItems: 'center', marginBottom: SPACING.xl, borderWidth: 1, borderColor: COLORS.border,
          gap: 12
        }}>
          <Skeleton width="40%" height={14} borderRadius={4} />
          <Skeleton width="60%" height={36} borderRadius={6} />
          <Skeleton width="50%" height={14} borderRadius={4} />
        </View>

        <Skeleton width="100%" height={54} borderRadius={RADIUS.md} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E5E7EB', // light grey pulse color
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: '47%',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  etaBar: {
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.accent + '20',
  },
  list: {
    padding: SPACING.md,
    gap: 12,
  },
  serviceCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    ...SHADOW.sm,
    justifyContent: 'space-between',
  },
});
