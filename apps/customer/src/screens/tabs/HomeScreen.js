import React, { useState, useEffect, useRef, Component } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image, Animated, Easing, Platform, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useApp, CategoryGridSkeleton } from '@gharseva/shared';
import { getCategoryImageUrl } from '../../utils/categoryImages';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error("HomeScreen Error:", error, errorInfo); }
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20}}>
          <Text style={{color: 'red', fontSize: 18, fontWeight: 'bold'}}>HomeScreen Crashed</Text>
          <Text style={{marginTop: 10}}>{this.state.error && this.state.error.toString()}</Text>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function InitialsAvatar({ name, color, size = 32, url }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#f1f5f9' }}
      />
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || '#0f172a', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.38, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

function OfferTicker() {
  const { offers } = useApp();
  const [textWidth, setTextWidth] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTextWidth(0);
  }, [offers]);

  useEffect(() => {
    if (textWidth > 0) {
      const startAnimation = () => {
        scrollX.setValue(0);
        Animated.timing(scrollX, {
          toValue: 1,
          duration: 18000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== 'web',
        }).start((result) => {
          if (result.finished) {
            startAnimation();
          }
        });
      };
      startAnimation();
    }
  }, [textWidth, scrollX]);

  if (!offers || offers.length === 0) {
    return null;
  }

  const offerText = offers.map(o => o.text).join('  •  ') + '  •  ';

  const translateX = scrollX.interpolate({
    inputRange: [0, 1],
    outputRange: [-textWidth, 0],
  });

  return (
    <View style={styles.marquee}>
      <Animated.View style={{ transform: [{ translateX }], flexDirection: 'row', width: textWidth ? textWidth * 2 : 9999 }}>
        <Text 
          numberOfLines={1}
          style={styles.marqueeItem}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && textWidth === 0) setTextWidth(w);
          }}
        >
          {offerText}
        </Text>
        {textWidth > 0 && (
          <Text numberOfLines={1} style={styles.marqueeItem}>
            {offerText}
          </Text>
        )}
      </Animated.View>
    </View>
  );
}

function HomeScreenContent({ navigation }) {
  const { currentUser, addresses, getUpcomingBookings, categories, isCategoriesLoading } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const upcoming = getUpcomingBookings();
  const popularServices = categories ? categories.filter(c => c.popular) : [];
  const allServices = categories || [];

  const primaryAddress = addresses?.[0]
    ? [addresses[0].houseNo, addresses[0].building, addresses[0].landmark].filter(Boolean).join(', ')
    : currentUser?.address;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingCategories = trimmedQuery
    ? allServices.filter(
        (cat) =>
          cat.name?.toLowerCase().includes(trimmedQuery) ||
          cat.description?.toLowerCase().includes(trimmedQuery)
      )
    : [];
  const matchingServices = trimmedQuery
    ? allServices.flatMap((cat) =>
        (cat.services || [])
          .filter(
            (srv) =>
              srv.name?.toLowerCase().includes(trimmedQuery) ||
              srv.desc?.toLowerCase().includes(trimmedQuery)
          )
          .map((srv) => ({ category: cat, service: srv }))
      )
    : [];

  return (
    <SafeAreaView style={styles.safe}>
      
      {/* Topbar */}
      <View style={styles.homeTopbar}>
        <View style={styles.homeToprow}>
          <TouchableOpacity style={styles.locationBtn} onPress={() => navigation.navigate('SavedAddresses')}>
            <View style={styles.iconCircle}>
              <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M12 22s7-7.58 7-12A7 7 0 0 0 5 10c0 4.42 7 12 7 12Z"/>
                <Circle cx="12" cy="10" r="2.5"/>
              </Svg>
            </View>
            <View style={styles.locationText}>
              <Text style={styles.locationLabel}>DELIVER TO</Text>
              <Text style={styles.locationValue} numberOfLines={1}>
                {primaryAddress || 'Set your address'}
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Bookings')}>
              <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
                <Path d="M13.7 21a2 2 0 0 1-3.4 0"/>
              </Svg>
              {upcoming && upcoming.length > 0 && <View style={styles.bellDot} />}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <InitialsAvatar name={currentUser?.name} color={currentUser?.avatarColor} size={32} url={currentUser?.profilePicUrl} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="11" cy="11" r="7"/>
            <Path d="m21 21-4.3-4.3"/>
          </Svg>
          <TextInput
            style={styles.searchInput}
            placeholder="Search 'AC service', 'deep cleaning'…"
            placeholderTextColor="#64748b"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchBtn}>
              <Text style={styles.clearSearchText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        
        <OfferTicker />

        {trimmedQuery ? (
          <View style={styles.pad}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Search Results</Text>
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.seeAll}>Clear</Text>
              </TouchableOpacity>
            </View>

            {matchingServices.length === 0 && matchingCategories.length === 0 ? (
              <View style={styles.emptySearchBox}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🔍</Text>
                <Text style={styles.emptySearchTitle}>No matching services</Text>
                <Text style={styles.emptySearchSub}>Try searching for cleaning, plumbing, electrical, or AC repair.</Text>
              </View>
            ) : (
              <>
                {matchingServices.map(({ category, service }) => (
                  <TouchableOpacity
                    key={`${category.id}-${service.id}`}
                    style={styles.searchResultCard}
                    onPress={() => navigation.navigate('BookingFlow', { category, service })}
                  >
                    <View style={styles.searchResultIcon}>
                      <Text style={{ fontSize: 20 }}>{category.icon || '🔧'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{service.name}</Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        {category.name} · ₹{service.price}{service.unit === 'hr' ? '/hr' : ''}
                      </Text>
                    </View>
                    <Text style={styles.searchResultCta}>Book →</Text>
                  </TouchableOpacity>
                ))}

                {matchingCategories.map((category) => (
                  <TouchableOpacity
                    key={`cat-${category.id}`}
                    style={styles.searchResultCard}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={styles.searchResultIcon}>
                      <Text style={{ fontSize: 20 }}>{category.icon || '🛠️'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{category.name}</Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        Category · {(category.services || []).length} services
                      </Text>
                    </View>
                    <Text style={styles.searchResultCta}>View →</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </View>
        ) : (
        <View style={styles.pad}>
          {/* Hero Banner */}
          <View style={styles.hero}>
            <View style={styles.heroBlob1} />
            <View style={styles.heroBlob2} />
            <View style={styles.heroBadge}>
              <Svg width="11" height="11" viewBox="0 0 24 24" fill="#fff" style={{marginRight: 4}}>
                <Path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/>
              </Svg>
              <Text style={styles.heroBadgeText}>10 MIN SERVICE</Text>
            </View>
            <Text style={styles.heroTitle}>GharSeva{'\n'}Experts</Text>
            <Text style={styles.heroSub}>Top-rated professionals for all your home needs.</Text>
            <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.heroBtnText}>Book Now</Text>
            </TouchableOpacity>
            <View style={{position: 'absolute', bottom: -10, right: -10}}>
              <Svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <Path d="m15 12 5.5 5.5a2.1 2.1 0 0 1-3 3L12 15"/><Path d="m9 12 1.5-1.5"/><Path d="M3 21l3-3"/><Path d="m14 6-3.5 3.5-3-3L11 3l3 3Z"/>
              </Svg>
            </View>
          </View>

          {/* Category Grid */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>What do you need?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            
            {isCategoriesLoading ? (
              <CategoryGridSkeleton />
            ) : (
              <View style={styles.catGrid}>
                {allServices.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.catItem}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={styles.catImageWrap}>
                      <Image
                        source={{ uri: getCategoryImageUrl(category) }}
                        style={styles.catFullImage}
                        resizeMode="cover"
                      />
                    </View>
                    <View style={styles.catMetaArea}>
                      <Text style={styles.catName} numberOfLines={2}>{category.name}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Your Schedule */}
          {upcoming && upcoming.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Your Schedule</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Bookings')}>
                  <Text style={styles.sectionLink}>See All</Text>
                </TouchableOpacity>
              </View>
              {upcoming.slice(0, 3).map(b => (
                <TouchableOpacity key={b.id} style={styles.scheduleCard} onPress={() => navigation.navigate('Bookings')}>
                  <View style={[styles.scheduleTile, {backgroundColor: '#dbeafe'}]}>
                    <Text style={{fontSize: 20}}>{b.categoryIcon}</Text>
                  </View>
                  <View style={styles.scheduleGrow}>
                    <Text style={styles.itemTitle}>{b.serviceName}</Text>
                    <Text style={styles.itemSub}>
                      {b.scheduledDate ? `${b.scheduledDate}${b.scheduledTime ? `, ${b.scheduledTime}` : ''}` : 'ASAP'} · {b.pro?.name || b.proName || 'Finding Pro...'}
                    </Text>
                  </View>
                  <View style={[styles.chip, {backgroundColor: '#dbeafe'}]}>
                    <Text style={[styles.chipText, {color: '#2563eb'}]}>
                      {b.status === 'active' ? 'On the way' : b.status === 'in_progress' ? 'In Progress' : 'Upcoming'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Most Booked (Popular) */}
          {popularServices && popularServices.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Most Booked</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {popularServices.map((category, index) => {
                  const badgeText = index % 2 === 0 ? '🔥 Popular' : '✨ New';
                  const badgeColor = index % 2 === 0 ? '#ea580c' : '#2563eb';
                  const firstServicePrice = category.services?.[0]?.price;
                  const price = '₹' + (firstServicePrice || (299 + index * 100));
                  const rating = (4.7 + ((index % 3) * 0.1)).toFixed(1);

                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={styles.bookedCard}
                      onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                    >
                      <View style={styles.bookedCover}>
                        <Image
                          source={{ uri: getCategoryImageUrl(category) }}
                          style={styles.bookedImage}
                          resizeMode="cover"
                        />
                        <Text style={[styles.bookedBadge, {color: badgeColor}]}>{badgeText}</Text>
                      </View>
                      <View style={styles.bookedBody}>
                        <Text style={styles.bookedName}>{category.name}</Text>
                        <View style={styles.bookedMeta}>
                          <Text style={styles.bookedPrice}>Starts at {price}</Text>
                          <Text style={styles.bookedRating}>★ {rating}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

        </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function HomeScreen(props) {
  return (
    <ErrorBoundary>
      <HomeScreenContent {...props} />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  homeTopbar: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  homeToprow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffe4e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationText: {
    flex: 1,
    paddingRight: 10,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#e11d48',
    letterSpacing: 0.5,
  },
  locationValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    backgroundColor: '#e11d48',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  searchInput: {
    fontSize: 13,
    color: '#0f172a',
    flex: 1,
    padding: 0,
  },
  clearSearchBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  clearSearchText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '700',
  },
  emptySearchBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  emptySearchTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  emptySearchSub: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  searchResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 12,
  },
  searchResultIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff1f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchResultCta: {
    fontSize: 13,
    fontWeight: '700',
    color: '#e11d48',
  },
  marquee: {
    backgroundColor: '#fff1f2',
    borderBottomWidth: 1,
    borderBottomColor: '#ffe4e6',
    paddingVertical: 8,
    overflow: 'hidden',
  },
  marqueeItem: {
    fontSize: 12,
    fontWeight: '700',
    color: '#be123c',
    marginRight: 24,
  },
  pad: {
    padding: 20,
  },
  hero: {
    backgroundColor: '#e11d48',
    borderRadius: 24,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#e11d48',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  heroBlob1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  heroBlob2: {
    position: 'absolute',
    bottom: -30,
    left: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  heroBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 32,
  },
  heroSub: {
    fontSize: 13,
    color: '#ffe4e6',
    marginTop: 8,
    marginBottom: 20,
    width: '80%',
    lineHeight: 18,
  },
  heroBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  heroBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#e11d48',
  },
  section: {
    marginBottom: 28,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 16, // only used directly if no sectionRow
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e11d48',
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  catItem: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 4,
  },
  catImageWrap: {
    width: '100%',
    height: 92,
    backgroundColor: '#f1f5f9',
    position: 'relative',
    overflow: 'hidden',
  },
  catFullImage: {
    width: '100%',
    height: '100%',
  },
  catMetaArea: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    minHeight: 46,
  },
  catName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    lineHeight: 15,
  },
  scheduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginBottom: 12,
  },
  scheduleTile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  scheduleGrow: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  itemSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  bookedCard: {
    width: 145,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  bookedCover: {
    height: 95,
    width: '100%',
    position: 'relative',
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
  },
  bookedImage: {
    width: '100%',
    height: '100%',
  },
  bookedBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: '800',
  },
  bookedBody: {
    padding: 12,
  },
  bookedName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  bookedMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookedPrice: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  bookedRating: {
    fontSize: 10,
    fontWeight: '800',
    color: '#f59e0b',
  },
});
