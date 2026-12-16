import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function PrivacyPolicyScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Intro */}
        <View style={styles.introCard}>
          <Text style={styles.lastUpdated}>LAST UPDATED: JULY 2026</Text>
          <Text style={styles.introText}>
            GharSeva is committed to protecting your privacy. This Privacy Policy details how we collect, safeguard, and use your personal information.
          </Text>
        </View>

        {/* Policies list */}
        {[
          {
            num: '1',
            title: 'Information We Collect',
            desc: 'We collect personal details such as your name, email address, phone number, and location address. This information is required to establish your profile account and coordinate service bookings.'
          },
          {
            num: '2',
            title: 'How We Use Data',
            desc: 'We use your personal data to match booking requests with nearby Pros, communicate updates via text, process payments securely, verify bookings via OTP codes, and provide active customer support.'
          },
          {
            num: '3',
            title: 'Information Sharing',
            desc: 'We share your profile name, phone number, and service address with the assigned Pro only during active service hours. We strictly never sell, lease, or rent your personal information to third-party marketing companies.'
          },
          {
            num: '4',
            title: 'Payment Details Protection',
            desc: 'All credit card checkout details and payment processing are handled securely by PCI-compliant payment gateways (Razorpay). Card numbers and CVVs are encrypted and never stored on GharSeva servers.'
          },
          {
            num: '5',
            title: 'Data Deletion & Ownership',
            desc: 'You maintain full control of your personal data. You can choose to permanently delete your GharSeva account at any time, which immediately purges all profile records, saved addresses, and historical bookings from our database.'
          },
          {
            num: '6',
            title: 'Contact Privacy Support',
            desc: 'If you have questions regarding this privacy policy or would like to request details about your stored personal data records, please email our security officer at privacy@gharseva.com.'
          }
        ].map((item) => (
          <View key={item.num} style={styles.policyCard}>
            <View style={styles.policyHeader}>
              <View style={styles.numBadge}>
                <Text style={styles.numText}>{item.num}</Text>
              </View>
              <Text style={styles.policyTitle}>{item.title}</Text>
            </View>
            <View style={styles.divider} />
            <Text style={styles.policyDesc}>{item.desc}</Text>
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

  // Policy Card
  policyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  policyHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  numBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  numText: { fontSize: 13, fontFamily: 'Outfit_800ExtraBold', color: COLORS.primary },
  policyTitle: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#1E1F4B', flex: 1 },
  divider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 12 },
  policyDesc: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 18 },
});
