import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '@gharseva/shared';
import { getCategoryImageUrl } from '../../utils/categoryImages';

export default function CategoriesScreen({ navigation }) {
  const { categories } = useApp();

  return (
    <SafeAreaView style={styles.safe}>
      {/* Sub Header */}
      <View style={styles.subHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="m15 18-6-6 6-6"/>
          </Svg>
        </TouchableOpacity>
        <Text style={styles.subTitle}>All Categories</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad}>
        <View style={styles.catGrid}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat.id} 
              style={styles.catItem}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('ServiceOptions', { categoryId: cat.id })}
            >
              <View style={styles.catIconWrap}>
                <Image
                  source={{ uri: getCategoryImageUrl(cat) }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.catMeta}>
                <Text style={styles.catLabel} numberOfLines={2}>{cat.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  pad: {
    padding: 20,
    paddingTop: 16,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  catItem: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  catIconWrap: {
    width: '100%',
    height: 90,
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
  },
  catMeta: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    minHeight: 46,
  },
  catLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    lineHeight: 15,
  },
});
