import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image, Modal,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useApp, ServiceOptionsSkeleton, BASE_URL } from '@gharseva/shared';

export default function ServiceOptionsScreen({ route, navigation }) {
  const { categoryId } = route.params;
  const { categories } = useApp();
  
  const [category, setCategory] = useState(() => categories.find(c => 
    String(c.id) === String(categoryId) || 
    (c.slug && c.slug.toLowerCase() === String(categoryId).toLowerCase()) ||
    (c.name && c.name.toLowerCase() === String(categoryId).toLowerCase())
  ));
  
  const [loading, setLoading] = useState(!category);
  const [selectedService, setSelectedService] = useState(null);
  
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const openGallery = (images, index) => {
    setGalleryImages(images);
    setActiveImageIndex(index);
    setGalleryVisible(true);
  };

  React.useEffect(() => {
    const fetchDetailedCategory = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/categories/id/${categoryId}`);
        if (response.ok) {
          const data = await response.json();
          setCategory(data);
        }
      } catch (error) {
        console.error('Failed to fetch category details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetailedCategory();
  }, [categoryId]);

  if (loading) {
    return <ServiceOptionsSkeleton />;
  }

  if (!category) return null;

  const handleSelect = (service) => {
    setSelectedService(service);
    navigation.navigate('BookingFlow', { category, service });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Sub Header */}
      <View style={styles.subHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="m15 18-6-6 6-6"/>
          </Svg>
        </TouchableOpacity>
        
        <View style={[styles.tileIcon, { backgroundColor: category.colorLight || '#f1f5f9', overflow: 'hidden' }]}>
          {category.imageUrl ? (
            <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 24 }}>{category.icon}</Text>
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.subTitle}>{category.name}</Text>
          <Text style={styles.itemSub}>{category.description || 'Professional services'}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad}>
        
        {/* Avail Banner */}
        <View style={styles.availBanner}>
          <View style={styles.pulseDot} />
          <Text style={styles.availText}>Pros available now · Avg arrival {category.eta || '22 min'}</Text>
        </View>

        <Text style={styles.labelSmall}>CHOOSE A SERVICE</Text>

        {(category.services || []).map(service => (
          <View key={service.id} style={styles.serviceItem}>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{service.name}</Text>
              <Text style={styles.servicePrice}>₹{service.price}{service.unit === 'hr' ? '/hr' : ''}</Text>
              
              <Text style={styles.serviceDesc}>{service.desc}</Text>
              
              {service.duration && (
                <View style={styles.serviceMeta}>
                  <Text style={styles.serviceMetaText}>🕒 {service.duration[0]} hr</Text>
                </View>
              )}

              {service.images && service.images.length > 0 && (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  {service.images.slice(0, 3).map((img, idx) => {
                    const isLast = idx === 2 && service.images.length > 3;
                    return (
                      <TouchableOpacity
                        key={idx}
                        activeOpacity={0.8}
                        onPress={() => openGallery(service.images, idx)}
                        style={{ width: 60, height: 60, borderRadius: 8, overflow: 'hidden', position: 'relative' }}
                      >
                        <Image source={{ uri: img }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                        {isLast && (
                          <View style={{
                            ...StyleSheet.absoluteFillObject,
                            backgroundColor: 'rgba(0,0,0,0.55)',
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}>
                            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>
                              +{service.images.length - 2}
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => handleSelect(service)}>
              <Text style={styles.addBtnText}>Add</Text>
              <Svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M5 12h14M12 5v14"/>
              </Svg>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.labelSmall}>WHY CHOOSE US</Text>
        <View style={styles.card}>
          <View style={styles.whyGrid}>
            <View style={styles.whyItem}>
              <View style={[styles.whyIcon, { backgroundColor: '#ffe4e6' }]}>
                <Text style={{fontSize: 16}}>🛡️</Text>
              </View>
              <Text style={styles.whyLabel}>Verified pros</Text>
            </View>
            
            <View style={styles.whyItem}>
              <View style={[styles.whyIcon, { backgroundColor: '#dbeafe' }]}>
                <Text style={{fontSize: 16}}>🎓</Text>
              </View>
              <Text style={styles.whyLabel}>Certified & trained</Text>
            </View>
            
            <View style={styles.whyItem}>
              <View style={[styles.whyIcon, { backgroundColor: '#d1fae5' }]}>
                <Text style={{fontSize: 16}}>💰</Text>
              </View>
              <Text style={styles.whyLabel}>Price match</Text>
            </View>
            
            <View style={styles.whyItem}>
              <View style={[styles.whyIcon, { backgroundColor: '#fef3c7' }]}>
                <Text style={{fontSize: 16}}>🔄</Text>
              </View>
              <Text style={styles.whyLabel}>Free reschedule</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Gallery Modal */}
      <Modal
        visible={galleryVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setGalleryVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setGalleryVisible(false)}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          {galleryImages.length > 0 && (
            <View style={styles.activeImageWrapper}>
              <Image source={{ uri: galleryImages[activeImageIndex] }} style={styles.fullImage} resizeMode="contain" />
              {galleryImages.length > 1 && (
                <>
                  <TouchableOpacity
                    style={[styles.navBtn, styles.prevBtn]}
                    onPress={() => setActiveImageIndex(prev => (prev - 1 + galleryImages.length) % galleryImages.length)}
                  >
                    <Text style={styles.navText}>‹</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.navBtn, styles.nextBtn]}
                    onPress={() => setActiveImageIndex(prev => (prev + 1) % galleryImages.length)}
                  >
                    <Text style={styles.navText}>›</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
          {galleryImages.length > 0 && (
            <Text style={styles.counterText}>
              {activeImageIndex + 1} of {galleryImages.length}
            </Text>
          )}
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  itemSub: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  pad: {
    padding: 20,
  },
  availBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dbeafe',
    marginBottom: 24,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginRight: 12,
  },
  availText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e3a8a',
  },
  labelSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  serviceItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  serviceInfo: {
    flex: 1,
    paddingRight: 16,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  serviceDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 8,
  },
  serviceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceMetaText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#fff1f2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffe4e6',
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#e11d48',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  whyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  whyItem: {
    width: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  whyIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whyLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  modalContainer: {
    flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center', alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute', top: 40, right: 20, zIndex: 10,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  closeText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  activeImageWrapper: {
    width: '100%', height: '65%',
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  fullImage: { width: '90%', height: '100%' },
  navBtn: {
    position: 'absolute', top: '45%', width: 50, height: 50,
    borderRadius: 25, backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center', alignItems: 'center', zIndex: 5,
  },
  prevBtn: { left: 16 },
  nextBtn: { right: 16 },
  navText: { color: '#fff', fontSize: 32, fontWeight: '300' },
  counterText: { color: '#fff', fontSize: 14, fontWeight: '600', marginVertical: 16 },
});
