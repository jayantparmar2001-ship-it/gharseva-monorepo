import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';

export default function OnboardingScreen({ onDone }) {
  const [step, setStep] = useState(0);

  if (step === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.preScreen}>
          <LinearGradient colors={['#f97316', '#e11d48']} style={styles.logoMark} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Path d="m3 10 9-7 9 7"/>
              <Path d="M5 9v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9"/>
            </Svg>
          </LinearGradient>
          <Text style={styles.brandTitle}>GharSeva</Text>
          <Text style={styles.brandTagline}>Home services, done right.</Text>
          
          <View style={styles.dotsRow}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
          
          <TouchableOpacity onPress={() => setStep(1)} style={{ width: '100%' }}>
            <LinearGradient colors={['#f97316', '#e11d48']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnPrimary}>
              <Text style={styles.btnPrimaryText}>Continue</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.preScreen}>
        <LinearGradient colors={['#38bdf8', '#6366f1']} style={styles.logoMark} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <Svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/>
          </Svg>
        </LinearGradient>
        <Text style={[styles.brandTitle, { fontSize: 28, lineHeight: 34 }]}>Verified pros,{'\n'}at your doorstep</Text>
        <Text style={styles.brandTagline}>Book trusted, background-checked professionals for every home need — in minutes.</Text>
        
        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>
        
        <TouchableOpacity onPress={onDone} style={{ width: '100%' }}>
          <LinearGradient colors={['#f97316', '#e11d48']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  preScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 32,
    textAlign: 'center',
  },
  logoMark: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#e11d48',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 10,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  brandTagline: {
    fontSize: 15,
    color: '#64748b',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 28,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e2e8f0',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#e11d48',
  },
  btnPrimary: {
    width: '100%',
    paddingVertical: 16,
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
    fontSize: 16,
    fontWeight: '700',
  }
});
