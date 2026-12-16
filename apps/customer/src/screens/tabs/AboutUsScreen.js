import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function AboutUsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Banner area */}
        <View style={styles.heroCard}>
          <Text style={styles.heroSubtitle}>SERVING HAPPINESS SINCE 2026</Text>
          <Text style={styles.heroTitle}>Your Home.{"\n"}Our Commitment.</Text>
        </View>

        {/* Trusted By statistics section */}
        <Text style={styles.sectionHeader}>Trusted By Families</Text>
        <View style={styles.statsCard}>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🏠</Text>
            <Text style={styles.statVal}>50,000+</Text>
            <Text style={styles.statLbl}>Houses Served</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>⭐️</Text>
            <Text style={styles.statVal}>4.9 / 5</Text>
            <Text style={styles.statLbl}>User Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>👷‍♂️</Text>
            <Text style={styles.statVal}>5,000+</Text>
            <Text style={styles.statLbl}>Certified Pros</Text>
          </View>
        </View>

        {/* Why Choose Us Section */}
        <Text style={styles.sectionHeader}>Why Choose GharSeva?</Text>
        <View style={styles.whyUsContainer}>
          {[
            {
              emoji: '🛡️',
              title: 'Verified & Insured Pros',
              desc: 'Every service partner goes through background check verification and skill certification tests.'
            },
            {
              emoji: '💰',
              title: 'Transparent Pricing',
              desc: 'Know exactly what you pay for before you book. No hidden charges, commissions, or surprise surcharges.'
            },
            {
              emoji: '🎯',
              title: 'Premium Standard Quality',
              desc: 'Standardized delivery checklists, top-grade chemicals, and tools guarantee premium care.'
            },
            {
              emoji: '🤝',
              title: 'Service Protection Insurance',
              desc: 'Enjoy peace of mind with accidental damage cover guarantees up to ₹10,000.'
            }
          ].map((item, index) => (
            <View key={index} style={styles.whyUsCard}>
              <Text style={styles.whyUsEmoji}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.whyUsTitle}>{item.title}</Text>
                <Text style={styles.whyUsDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Thoughtful details / Mission philosophy */}
        <Text style={styles.sectionHeader}>Our Philosophy</Text>
        <View style={styles.philosophyCard}>
          <Text style={styles.philosophyText}>
            At GharSeva, we believe that home is a sanctuary. In today’s fast-paced urban lifestyle, finding reliable, trustworthy, and high-quality assistance shouldn’t be a challenge. We are dedicated to providing a service that respects your time and values your safety.
          </Text>
          <Text style={styles.philosophyText}>
            We also believe in upliftment. We work close with local service professionals (electricians, cleaners, beauticians), providing them with fair livelihood earnings, training, and standard insurance protection.
          </Text>

          <View style={styles.quoteBox}>
            <Text style={styles.quoteText}>
              "Our goal is to build a service platform rooted in trust, customer convenience, and the dignity of labor."
            </Text>
            <Text style={styles.quoteAuthor}>— Founders, GharSeva</Text>
          </View>
        </View>

        <View style={{ height: SPACING.lg }} />
      </ScrollView>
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

  // Hero Card
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    padding: 28,
    marginBottom: SPACING.md,
    ...SHADOW.md,
  },
  heroSubtitle: { color: '#ffffff80', fontSize: 10, fontFamily: 'Outfit_700Bold', letterSpacing: 1, marginBottom: 6 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontFamily: 'Outfit_800ExtraBold', lineHeight: 30 },

  // Section Header
  sectionHeader: {
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 10,
    paddingLeft: 4,
  },

  // Stats Card
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: SPACING.xs,
    ...SHADOW.sm,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statEmoji: { fontSize: 22, marginBottom: 4 },
  statVal: { fontSize: 18, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B' },
  statLbl: { fontSize: 10, fontFamily: 'Outfit_500Medium', color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: COLORS.borderLight },

  // Why Choose Us
  whyUsContainer: { gap: 10 },
  whyUsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
    ...SHADOW.sm,
  },
  whyUsEmoji: { fontSize: 26, alignSelf: 'flex-start' },
  whyUsTitle: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#1E1F4B' },
  whyUsDesc: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },

  // Philosophy Card
  philosophyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  philosophyText: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 20, marginBottom: 12 },
  quoteBox: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: 14,
    padding: 16,
    marginTop: 10,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  quoteText: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', fontStyle: 'italic', color: '#1E1F4B', lineHeight: 18 },
  quoteAuthor: { fontSize: 10, fontFamily: 'Outfit_700Bold', color: COLORS.textSecondary, marginTop: 8, textTransform: 'uppercase' },
});
