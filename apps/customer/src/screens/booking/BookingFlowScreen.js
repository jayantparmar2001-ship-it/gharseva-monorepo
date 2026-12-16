import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Image
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useApp, COLORS, showAlert } from '@gharseva/shared';

const TIME_SLOTS = ['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '05:00 PM', '07:00 PM'];

export default function BookingFlowScreen({ route, navigation }) {
  const { category, service } = route.params;
  const { currentUser, createBooking } = useApp();

  const [step, setStep] = useState(0); // 0 = Schedule, 1 = Address
  const [bookingType, setBookingType] = useState('instant'); // 'instant' | 'scheduled'
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [notes, setNotes] = useState('');
  
  // Address selection
  const [savedAddresses] = useState([
    { id: '1', type: 'Home', address: currentUser?.address || '201, Silver Residency, Indore, Madhya Pradesh', icon: '🏠', color: '#f97316' },
    { id: '2', type: 'Work', address: '4th Floor, Vijay Nagar, Indore, Madhya Pradesh', icon: '🏢', color: '#3b82f6' }
  ]);
  const [selectedAddressId, setSelectedAddressId] = useState('1');
  const [customAddress, setCustomAddress] = useState('');
  const [showCustomAddress, setShowCustomAddress] = useState(false);
  
  const [loading, setLoading] = useState(false);

  // Hardcode duration handling if needed, but HTML doesn't show duration selection, just scheduling.
  const duration = service.duration ? service.duration[0] : null;
  const price = service.unit === 'hr' && duration ? service.price * duration : service.price;

  // Generate next 5 days in local timezone
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return {
      key: `${yyyy}-${mm}-${dd}`,
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });

  const handleNext = () => {
    if (step === 0) {
      if (bookingType === 'scheduled' && (!selectedDate || !selectedTime)) {
        showAlert('Select Date & Time', 'Please pick a date and time slot.');
        return;
      }
      setStep(1);
    }
  };

  const handleConfirmClick = async () => {
    const finalAddress = showCustomAddress ? customAddress : savedAddresses.find(a => a.id === selectedAddressId)?.address;
    if (!finalAddress) {
      showAlert('Address Required', 'Please select or enter an address.');
      return;
    }

    setLoading(true);
    try {
      const bookingPayload = {
        category,
        service,
        scheduledDate: bookingType === 'scheduled' ? selectedDate : null,
        scheduledTime: bookingType === 'scheduled' ? selectedTime : null,
        duration,
        address: finalAddress,
        notes,
      };
      
      const booking = await createBooking(bookingPayload);
      setLoading(false);
      
      if (bookingType === 'instant') {
        navigation.navigate('SearchingPro', { bookingId: booking.id });
      } else {
        navigation.navigate('PaymentScreen', { bookingId: booking.id });
      }
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to create booking. Please contact support.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      
      {/* Sub Header */}
      <View style={styles.subHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => step > 0 ? setStep(step - 1) : navigation.goBack()}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="m15 18-6-6 6-6"/>
          </Svg>
        </TouchableOpacity>
        
        {step === 0 ? (
          <>
            <View style={[styles.tileIcon, { backgroundColor: category.colorLight || '#f1f5f9', overflow: 'hidden' }]}>
              {category.imageUrl ? (
                <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              ) : (
                <Text style={{ fontSize: 24 }}>{category.icon}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.subTitle}>{service.name}</Text>
              <Text style={styles.itemSub}>₹{price}</Text>
            </View>
          </>
        ) : (
          <View style={{ flex: 1 }}>
            <Text style={styles.subTitle}>Select Address</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
        
        {/* STEP 0: SCHEDULE */}
        {step === 0 && (
          <View style={styles.stepContent}>
            {/* Instant vs Scheduled */}
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeBtn, bookingType === 'instant' && styles.typeBtnActive]}
                onPress={() => setBookingType('instant')}>
                <Text style={styles.typeEmoji}>⚡</Text>
                <Text style={[styles.typeName, bookingType === 'instant' && styles.typeNameActive]}>Right Now</Text>
                <Text style={styles.typeEta}>~{category.eta || '22 min'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, bookingType === 'scheduled' && styles.typeBtnActive]}
                onPress={() => setBookingType('scheduled')}>
                <Text style={styles.typeEmoji}>📅</Text>
                <Text style={[styles.typeName, bookingType === 'scheduled' && styles.typeNameActive]}>Schedule</Text>
                <Text style={styles.typeEta}>Pick a time</Text>
              </TouchableOpacity>
            </View>

            {bookingType === 'scheduled' && (
              <>
                <Text style={[styles.labelSmall, { marginTop: 8 }]}>SELECT DATE</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={{ gap: 10 }}>
                  {dates.map(d => (
                    <TouchableOpacity
                      key={d.key}
                      style={[styles.dateChip, selectedDate === d.key && styles.dateChipActive]}
                      onPress={() => setSelectedDate(d.key)}>
                      <Text style={[styles.dateChipText, selectedDate === d.key && styles.dateChipTextActive]}>{d.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.labelSmall}>SELECT TIME SLOT</Text>
                <View style={styles.timeWrap}>
                  {TIME_SLOTS.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.timeChip, selectedTime === t && styles.timeChipActive]}
                      onPress={() => setSelectedTime(t)}>
                      <Text style={[styles.timeChipText, selectedTime === t && styles.timeChipTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.labelSmall, {marginTop: 12}]}>ANY SPECIFIC INSTRUCTIONS?</Text>
            <TextInput
              style={styles.textareaField}
              placeholder="E.g. Ring the doorbell twice, park in visitor slot…"
              placeholderTextColor="#94a3b8"
              value={notes}
              onChangeText={setNotes}
              multiline
              textAlignVertical="top"
            />
          </View>
        )}

        {/* STEP 1: ADDRESS */}
        {step === 1 && (
          <>
            {!showCustomAddress ? (
              <>
                {savedAddresses.map(addr => (
                  <TouchableOpacity
                    key={addr.id}
                    style={[styles.radioCard, selectedAddressId === addr.id && styles.radioCardSelected]}
                    onPress={() => setSelectedAddressId(addr.id)}>
                    <View style={styles.radioDot}>
                      {selectedAddressId === addr.id && <View style={styles.radioDotFill} />}
                    </View>
                    <View style={[styles.radioTile, { backgroundColor: addr.color }]}>
                      <Text style={{ fontSize: 18 }}>{addr.icon}</Text>
                    </View>
                    <View style={styles.radioGrow}>
                      <Text style={styles.itemTitle}>{addr.type}</Text>
                      <Text style={styles.itemSubText}>{addr.address}</Text>
                    </View>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity style={styles.addAddrBtn} onPress={() => setShowCustomAddress(true)}>
                  <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M12 5v14M5 12h14"/>
                  </Svg>
                  <Text style={styles.addAddrBtnText}>Add New Address</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.labelSmall}>ENTER NEW ADDRESS</Text>
                <TextInput
                  style={styles.textareaField}
                  placeholder="Flat no., building, street, area..."
                  placeholderTextColor="#94a3b8"
                  value={customAddress}
                  onChangeText={setCustomAddress}
                  multiline
                  textAlignVertical="top"
                  autoFocus
                />
                <TouchableOpacity onPress={() => setShowCustomAddress(false)} style={{marginTop: 10}}>
                  <Text style={{color: '#3b82f6', fontWeight: '600'}}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* STICKY FOOTER */}
      <View style={styles.stickyFooter}>
        {step === 0 ? (
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.footerPrice}>₹{price}</Text>
              <Text style={styles.footerSubText}>Total (excl. fees)</Text>
            </View>
            <TouchableOpacity style={styles.footerBtn} onPress={handleNext}>
              <Text style={styles.footerBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={[styles.btnFull, loading && { opacity: 0.7 }]} 
            onPress={handleConfirmClick} 
            disabled={loading}>
            <Text style={styles.btnFullText}>{loading ? 'Processing...' : 'Continue to Payment'}</Text>
          </TouchableOpacity>
        )}
      </View>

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
    fontWeight: '600'
  },
  pad: {
    padding: 20,
  },
  stepContent: {
    // padding is handled by the parent ScrollView's pad, but we keep this wrapping view clean
  },
  typeRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  typeBtn: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16,
    padding: 16, alignItems: 'center', borderWidth: 1.5, borderColor: '#e2e8f0',
  },
  typeBtnActive: { borderColor: '#e11d48', backgroundColor: '#fff1f2' },
  typeEmoji: { fontSize: 28, marginBottom: 4 },
  typeName: { fontSize: 14, fontWeight: '800', color: '#64748b', marginBottom: 2 },
  typeNameActive: { color: '#be123c' },
  typeEta: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
  labelSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  chipScroll: {
    marginBottom: 24,
  },
  dateChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  dateChipActive: {
    borderColor: '#e11d48',
    backgroundColor: '#fff1f2',
  },
  dateChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  dateChipTextActive: {
    color: '#be123c',
  },
  timeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  timeChip: {
    width: '31%',
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  timeChipActive: {
    borderColor: '#e11d48',
    backgroundColor: '#fff1f2',
  },
  timeChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  timeChipTextActive: {
    color: '#be123c',
  },
  textareaField: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    padding: 16,
    fontSize: 14,
    color: '#0f172a',
    height: 100,
  },
  radioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  radioCardSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  radioDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioDotFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
  },
  radioTile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioGrow: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 2,
  },
  itemSubText: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  addAddrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#bfdbfe',
    marginTop: 8,
  },
  addAddrBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1d4ed8',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
  },
  footerSubText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  footerBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  footerBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  btnFull: {
    backgroundColor: '#e11d48',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnFullText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
});
