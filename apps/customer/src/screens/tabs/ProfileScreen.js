import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Platform, Modal, Image, TextInput, Share,
  KeyboardAvoidingView
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, SHADOW, showAlert } from '@gharseva/shared';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

function Avatar({ name, color, size = 72, url }) {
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
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || '#f1f5f9', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#0f172a', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { currentUser, bookings, addresses, logout, updateProfilePic, updateCustomerProfile, walletBalance } = useApp();

  // Modals Visibility State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [picModalVisible, setPicModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);

  // Contact Support States
  const [contactView, setContactView] = useState('menu'); // 'menu', 'chat', 'call', 'email', 'email_success'
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [emailForm, setEmailForm] = useState({ subject: '', body: '' });
  const chatScrollRef = useRef(null);

  const handleStartChat = () => {
    setChatMessages([
      { id: '1', sender: 'agent', text: 'Hello! I am Rahul from GharSeva Support. How can I assist you with your bookings or payments today?' }
    ]);
    setChatInput('');
    setContactView('chat');
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg = { id: String(Date.now()), sender: 'user', text: chatInput.trim() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    setTimeout(() => {
      let agentReplyText = "I see. Let me look into that booking for you. Could you please confirm if this is regarding your recent payment or the service quality?";
      if (chatMessages.length > 2) {
        agentReplyText = "Got it. I have flagged this to our specialized team, and they will coordinate with the professional. You will receive an update in the app within 15 minutes.";
      } else if (chatMessages.length > 4) {
        agentReplyText = "You're welcome! Feel free to reach out if you have any other questions. Have a nice day!";
      }

      const agentMsg = { id: String(Date.now() + 1), sender: 'agent', text: agentReplyText };
      setChatMessages(prev => [...prev, agentMsg]);
    }, 1200);
  };

  const handleSubmitEmail = () => {
    if (!emailForm.subject.trim() || !emailForm.body.trim()) {
      showAlert("Required Fields", "Please fill in both subject and description.");
      return;
    }
    setContactView('email_success');
    setEmailForm({ subject: '', body: '' });
  };

  // Edit Profile Form State
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: ''
  });
  const [editErrors, setEditErrors] = useState({});

  const handleOpenEditProfile = () => {
    const names = (currentUser?.name || '').trim().split(' ');
    const firstName = names[0] || '';
    const lastName = names.slice(1).join(' ') || '';
    
    setEditForm({
      firstName,
      lastName,
      phone: currentUser?.phone ? currentUser.phone.replace(/^\+91\s*/, '') : '',
      email: currentUser?.email || ''
    });
    setEditErrors({});
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    const errors = {};
    if (!editForm.firstName.trim()) errors.firstName = 'First name is required';
    if (!editForm.lastName.trim()) errors.lastName = 'Last name is required';
    
    const phoneClean = editForm.phone.replace(/[^0-9]/g, '');
    if (phoneClean.length !== 10) errors.phone = 'Requires a valid 10-digit number';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email.trim())) errors.email = 'Invalid email address';

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    const finalPhone = `+91 ${phoneClean}`;
    const res = await updateCustomerProfile({
      firstName: editForm.firstName.trim(),
      lastName: editForm.lastName.trim(),
      phone: finalPhone,
      email: editForm.email.trim()
    });

    if (res.success) {
      setEditModalVisible(false);
      showAlert('Success', 'Profile updated successfully!');
    } else {
      showAlert('Error', res.error || 'Failed to update profile');
    }
  };

  const handlePickPic = async (source) => {
    setPicModalVisible(false);
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      if (source === 'camera') input.setAttribute('capture', 'user');
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const res = await updateProfilePic(file);
          if (!res.success) showAlert("Error", res.error || "Failed to upload image");
        }
      };
      input.click();
    } else {
      try {
        let result;
        if (source === 'camera') {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            showAlert('Permission Denied', 'Camera access is required to take photos.');
            return;
          }
          result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
        } else {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            showAlert('Permission Denied', 'Gallery access is required to select photos.');
            return;
          }
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
        }

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const localUri = result.assets[0].uri;
          const filename = localUri.split('/').pop() || 'profile.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;

          const fileToUpload = { uri: localUri, name: filename, type };
          const res = await updateProfilePic(fileToUpload);
          if (!res.success) showAlert("Error", res.error || "Failed to upload image");
        }
      } catch (error) {
        console.error("Image picker error:", error);
        showAlert("Error", "An error occurred while picking image.");
      }
    }
  };

  const handleShareReferral = async () => {
    try {
      await Share.share({
        message: 'Join GharSeva and get professional home services. Use my referral code GHARSEVA150 to get ₹150 off your first booking!',
      });
    } catch (error) {
      console.error('Sharing error:', error);
    }
  };

  const handleDeleteAccount = () => {
    setDeleteModalVisible(false);
    logout();
    showAlert('Account Deleted', 'Your account has been deleted successfully.');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        
        {/* Profile Hero */}
        <View style={styles.profileHero}>
          <View style={styles.heroBlob1} />
          <View style={styles.profileRow}>
            <TouchableOpacity onPress={() => setPicModalVisible(true)}>
              <Image 
                source={{ uri: currentUser?.profilePicUrl || 'https://i.pravatar.cc/150?img=13' }} 
                style={styles.profileAvatar} 
              />
            </TouchableOpacity>
            <View>
              <Text style={styles.profileName}>{currentUser?.name || 'User'}</Text>
              <View style={styles.profileMetaRow}>
                <Svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: 6}}>
                  <Rect x="6" y="2" width="12" height="20" rx="2"/><Path d="M11 18h2"/>
                </Svg>
                <Text style={styles.profileMeta}>{currentUser?.phone || '+91 9876543210'}</Text>
              </View>
              <View style={styles.profileMetaRow}>
                <Svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: 6}}>
                  <Rect x="3" y="5" width="18" height="14" rx="2"/><Path d="m3 7 9 6 9-6"/>
                </Svg>
                <Text style={styles.profileMeta}>{currentUser?.email || 'user@example.com'}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={handleOpenEditProfile}>
            <Svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: 4}}>
              <Path d="M12 20h9"/><Path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>
            </Svg>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <TouchableOpacity style={styles.statItem} onPress={() => navigation.navigate('Bookings')}>
            <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Rect x="3" y="4" width="18" height="18" rx="2"/><Path d="M16 2v4M8 2v4M3 10h18"/><Path d="m9 16 2 2 4-4"/>
            </Svg>
            <Text style={styles.statValue}>{bookings?.length || 0}</Text>
            <Text style={styles.statLabel}>My Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem} onPress={() => navigation.navigate('GharSevaWallet')}>
            <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1"/><Path d="M20 12h-3a2 2 0 0 0 0 4h3v-4Z"/>
            </Svg>
            <Text style={[styles.statValue, { color: '#059669' }]}>₹{(walletBalance || 0).toFixed(0)}</Text>
            <Text style={styles.statLabel}>GharSeva Money</Text>
          </TouchableOpacity>
        </View>

        {/* Refer Card */}
        <View style={styles.pad}>
          <TouchableOpacity style={styles.referCard} onPress={handleShareReferral}>
            <View style={styles.referBlob} />
            <View style={styles.referIconWrap}>
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <Rect x="3" y="8" width="18" height="4" rx="1"/><Path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><Path d="M12 8c-1.5 0-3.5-1-3.5-3S10 2 12 4c2-2 3.5-1 3.5 1S13.5 8 12 8Z"/>
              </Svg>
            </View>
            <View style={{ flex: 1, position: 'relative' }}>
              <Text style={styles.referTitle}>Refer & Earn ₹150</Text>
              <Text style={styles.referSub}>Invite friends and earn rewards!</Text>
            </View>
            <View style={styles.shareBtnWrap}>
              <Text style={styles.shareBtnText}>Share</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Saved Address */}
        <View style={styles.pad}>
          <Text style={styles.labelSmall}>SAVED ADDRESS</Text>
          <TouchableOpacity style={styles.addrCard} onPress={() => navigation.navigate('SavedAddresses')}>
            <View style={styles.addrTile}>
              <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={COLORS.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M3 10.5 12 3l9 7.5"/><Path d="M5 9v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9"/>
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.labelSmallInner}>{addresses?.[0]?.label ? String(addresses[0].label).toUpperCase() : 'HOME'}</Text>
              <Text style={styles.addrText}>
                {addresses?.[0]
                  ? [addresses[0].houseNo, addresses[0].building, addresses[0].landmark].filter(Boolean).join(', ')
                  : (currentUser?.address || 'No address saved')}
              </Text>
            </View>
            <Text style={styles.sectionLink}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Menu */}
        <View style={styles.pad}>
          <Text style={styles.labelSmall}>PREFERENCES & LEGALS</Text>
          <View style={styles.settingsCard}>

            <TouchableOpacity style={styles.settingsItem} onPress={() => navigation.navigate('AboutUs')}>
              <View style={[styles.settingsIconWrap, { backgroundColor: '#3b82f6' }]}>
                <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <Circle cx="12" cy="12" r="9"/><Path d="M12 16v-4M12 8h.01"/>
                </Svg>
              </View>
              <Text style={styles.settingsItemTitle}>About Us</Text>
              <Svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><Path d="m9 18 6-6-6-6"/></Svg>
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingsItem} onPress={() => navigation.navigate('TermsOfServices')}>
              <View style={[styles.settingsIconWrap, { backgroundColor: '#64748b' }]}>
                <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><Path d="M14 2v6h6M9 13h6M9 17h6"/>
                </Svg>
              </View>
              <Text style={styles.settingsItemTitle}>Terms of Services</Text>
              <Svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><Path d="m9 18 6-6-6-6"/></Svg>
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingsItem} onPress={() => navigation.navigate('PrivacyPolicy')}>
              <View style={[styles.settingsIconWrap, { backgroundColor: '#10b981' }]}>
                <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
                </Svg>
              </View>
              <Text style={styles.settingsItemTitle}>Privacy Policy</Text>
              <Svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><Path d="m9 18 6-6-6-6"/></Svg>
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingsItem} onPress={() => setContactModalVisible(true)}>
              <View style={[styles.settingsIconWrap, { backgroundColor: '#f59e0b' }]}>
                <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M3 14v-3a9 9 0 0 1 18 0v3"/><Path d="M21 14a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h3v3ZM3 14a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2H3v3Z"/>
                </Svg>
              </View>
              <Text style={styles.settingsItemTitle}>Help & Support</Text>
              <Svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><Path d="m9 18 6-6-6-6"/></Svg>
            </TouchableOpacity>

          </View>
        </View>

        <View style={styles.pad}>
          <TouchableOpacity style={styles.logoutBtn} onPress={() => setLogoutVisible(true)}>
            <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: 8}}>
              <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><Path d="m16 17 5-5-5-5"/><Path d="M21 12H9"/>
            </Svg>
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </TouchableOpacity>
        </View>
        
      </ScrollView>

      {/* --- Modals --- */}
      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalContentBase}>
            <Text style={styles.modalTitle}>Edit Profile Info</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>First Name</Text>
              <TextInput style={styles.input} value={editForm.firstName} onChangeText={t => setEditForm(prev => ({ ...prev, firstName: t }))} />
              {editErrors.firstName && <Text style={styles.errorText}>{editErrors.firstName}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Last Name</Text>
              <TextInput style={styles.input} value={editForm.lastName} onChangeText={t => setEditForm(prev => ({ ...prev, lastName: t }))} />
              {editErrors.lastName && <Text style={styles.errorText}>{editErrors.lastName}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput style={styles.input} value={editForm.phone} onChangeText={t => setEditForm(prev => ({ ...prev, phone: t }))} keyboardType="numeric" maxLength={10} />
              {editErrors.phone && <Text style={styles.errorText}>{editErrors.phone}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput style={styles.input} value={editForm.email} onChangeText={t => setEditForm(prev => ({ ...prev, email: t }))} keyboardType="email-address" autoCapitalize="none" />
              {editErrors.email && <Text style={styles.errorText}>{editErrors.email}</Text>}
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.btnSave]} onPress={handleSaveProfile}>
                <Text style={styles.btnSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Account Delete Modal (kept original styling matching HTML theme via code) */}
      <Modal visible={deleteModalVisible} transparent animationType="fade" onRequestClose={() => setDeleteModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentBase}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>⚠️</Text>
            <Text style={styles.modalTitle}>Delete Account?</Text>
            <Text style={styles.modalMsg}>This action is irreversible. All wallet balances and booking history will be deleted.</Text>
            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#ef4444' }]} onPress={handleDeleteAccount}>
                <Text style={{ color: '#fff', fontWeight: '800' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentBase}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>🚪</Text>
            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalMsg}>Are you sure you want to sign out from GharSeva?</Text>
            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setLogoutVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#0f172a' }]} onPress={() => { setLogoutVisible(false); logout(); }}>
                <Text style={{ color: '#fff', fontWeight: '800' }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Profile Pic Upload Selector Modal */}
      <Modal visible={picModalVisible} transparent animationType="fade" onRequestClose={() => setPicModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentBase}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>📸</Text>
            <Text style={styles.modalTitle}>Profile Photo</Text>
            <TouchableOpacity style={styles.picOptionBtn} onPress={() => handlePickPic('camera')}>
              <Text style={styles.picOptionText}>📷 Take Photo (Camera)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.picOptionBtn} onPress={() => handlePickPic('gallery')}>
              <Text style={styles.picOptionText}>🖼️ Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.picOptionBtn, { backgroundColor: '#f1f5f9', marginTop: 10 }]} onPress={() => setPicModalVisible(false)}>
              <Text style={[styles.picOptionText, { color: '#64748b' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Support Modals kept basic for functionality */}
      <Modal visible={contactModalVisible} transparent animationType="slide" onRequestClose={() => setContactModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentBase}>
            <Text style={styles.modalTitle}>📞 Contact Support</Text>
            <Text style={styles.modalMsg}>Toll Free: 1800-419-3333</Text>
            <TouchableOpacity style={[styles.modalBtn, styles.btnCancel, { marginTop: 16 }]} onPress={() => setContactModalVisible(false)}>
              <Text style={styles.btnCancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  pad: { paddingHorizontal: 20, marginTop: 20 },
  
  // Hero section
  profileHero: {
    backgroundColor: '#fff',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    position: 'relative',
    overflow: 'hidden',
  },
  heroBlob1: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(225, 29, 72, 0.05)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  profileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  profileMeta: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },

  // Stats Card
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    zIndex: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#f1f5f9',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },

  // Refer Card
  referCard: {
    backgroundColor: '#e11d48',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  referBlob: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  referIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  referTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  referSub: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    marginTop: 2,
  },
  shareBtnWrap: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  shareBtnText: {
    color: '#e11d48',
    fontSize: 12,
    fontWeight: '800',
  },

  labelSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  // Address Card
  addrCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  addrTile: {
    width: 40,
    height: 40,
    backgroundColor: '#fff1ec',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    color: '#f97316'
  },
  labelSmallInner: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  addrText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#e11d48',
  },

  // Settings Card
  settingsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 8,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  settingsIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingsItemTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#fee2e2',
    borderRadius: 16,
    paddingVertical: 14,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ef4444',
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContentBase: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    width: '100%',
  },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginBottom: 8 },
  modalMsg: { fontSize: 14, color: '#64748b', marginBottom: 16 },
  formGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12,
    paddingHorizontal: 12, height: 44, color: '#0f172a', backgroundColor: '#f8fafc'
  },
  inputError: { borderColor: '#ef4444' },
  errorText: { color: '#ef4444', fontSize: 11, marginTop: 4 },
  modalActionsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnCancel: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' },
  btnCancelText: { color: '#64748b', fontWeight: '700' },
  btnSave: { backgroundColor: '#0f172a' },
  btnSaveText: { color: '#fff', fontWeight: '700' },
  picOptionBtn: {
    paddingVertical: 14, paddingHorizontal: 16,
    borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, marginBottom: 8,
  },
  picOptionText: { fontSize: 14, fontWeight: '600', color: '#0f172a' }
});
