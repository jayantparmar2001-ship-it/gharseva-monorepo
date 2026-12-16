import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function TermsOfServicesScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Intro */}
        <View style={styles.introCard}>
          <Text style={styles.lastUpdated}>LAST UPDATED: JULY 2026</Text>
          <Text style={styles.introText}>
            Please read these Terms of Service carefully before using the GharSeva platform. By accessing or using our services, you agree to be bound by these legal terms.
          </Text>
        </View>

        {/* Terms list */}
        {[
          {
            num: '1',
            title: 'Services & Pro Services',
            desc: 'GharSeva operates an online marketplace that connects retail customers seeking home services with independent certified professionals (Pros). GharSeva does not directly employ the Pros, nor do we assume responsibility for service execution beyond platform guidelines.'
          },
          {
            num: '2',
            title: 'Account Creation & Security',
            desc: 'Users must register with a valid email address, phone number, and name. You are solely responsible for keeping your login credentials secure and verifying the 6-digit OTP codes required for service validation.'
          },
          {
            num: '3',
            title: 'Bookings & Cancellations',
            desc: 'All booking assignments are subject to Pro availability in your locality. You may cancel any scheduled booking free of charge up to 2 hours before the start time. Late cancellations made within 2 hours of the slot will incur a ₹100 penalty.'
          },
          {
            num: '4',
            title: 'Payment & Wallet Terms',
            desc: 'All payments are processed securely through payment gateways (Razorpay). Funds added to the GharSeva Wallet or claimed via gift card vouchers are non-refundable, non-transferable, and can only be used for platform bookings.'
          },
          {
            num: '5',
            title: 'Customer Conduct & Safety',
            desc: 'Customers must provide a safe, sanitary, and respectful working environment for our Pros. Any verbal abuse, physical threat, or harassment of a Pro will result in immediate termination of your service booking and an permanent account ban.'
          },
          {
            num: '6',
            title: 'Limitation of Liability',
            desc: 'While we screen and vet all service professionals, GharSeva is not liable for personal injury or property damage resulting from services. Accidental damages are covered under the Protection Guarantee up to a maximum limit of ₹10,000, subject to reporting within 24 hours.'
          }
        ].map((item) => (
          <View key={item.num} style={styles.termCard}>
            <View style={styles.termHeader}>
              <View style={styles.numBadge}>
                <Text style={styles.numText}>{item.num}</Text>
              </View>
              <Text style={styles.termTitle}>{item.title}</Text>
            </View>
            <View style={styles.divider} />
            <Text style={styles.termDesc}>{item.desc}</Text>
          </View>
        ))}

        <View style={{ height: SPACING.md }} />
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

  // Intro Card
  introCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  lastUpdated: { fontSize: 10, fontFamily: 'Outfit_700Bold', color: COLORS.primary, letterSpacing: 0.5, marginBottom: 6 },
  introText: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 18 },

  // Term Card
  termCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  termHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  numBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  numText: { fontSize: 13, fontFamily: 'Outfit_800ExtraBold', color: COLORS.primary },
  termTitle: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#1E1F4B', flex: 1 },
  divider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 12 },
  termDesc: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 18 },
});
