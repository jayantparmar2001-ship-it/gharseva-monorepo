import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList, Switch,
  TouchableOpacity, Platform, ScrollView, TextInput, Alert, Modal, ActivityIndicator
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, webSocketService } from '@gharseva/shared';
import JobAlertModal from '../../components/JobAlertModal';
import * as Location from 'expo-location';

export default function ProviderDashboardScreen({ navigation }) {
  const { 
    currentUser, bookings, updateProviderStatus, logout, 
    fetchAvailableBookings, acceptBooking, startBooking, 
    completeBooking, updateProviderProfile, categories,
    fetchBookingById, fetchProviderBookings
  } = useApp();

  useEffect(() => {
    if (currentUser?.id) {
      fetchProviderBookings(currentUser.id);
    }
  }, [currentUser?.id]);

  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');

  const showAlert = (title, message) => {
    if (Platform.OS === 'web') {
      setNotificationTitle(title);
      setNotificationMessage(message);
      setNotificationModalVisible(true);
    } else {
      Alert.alert(title, message);
    }
  };

  const [isUpdating, setIsUpdating] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isStartingJob, setIsStartingJob] = useState(false);
  const [completingJobId, setCompletingJobId] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [incomingJob, setIncomingJob] = useState(null);
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [declinedJobs, setDeclinedJobs] = useState({});

  // Tab state: 'jobs' | 'profile' | 'history'
  const [activeTab, setActiveTab] = useState('jobs');

  // Profile Editor states
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editPassword, setEditPassword] = useState('');
  const [selectedSkills, setSelectedSkills] = useState(
    currentUser?.skills ? currentUser.skills.split(',').filter(Boolean) : []
  );

  // OTP start modal states
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpJobId, setOtpJobId] = useState(null);
  const [startOtpCode, setStartOtpCode] = useState('');

  // Synchronize profile editor state when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name || '');
      setEditPhone(currentUser.phone || '');
      setSelectedSkills(currentUser.skills ? currentUser.skills.split(',').filter(Boolean) : []);
    }
  }, [currentUser]);

  // Periodic polling for incoming jobs
  useEffect(() => {
    let interval;
    if (currentUser?.isApproved && currentUser?.isAvailable) {
      interval = setInterval(async () => {
        if (alertModalVisible || isAccepting || otpModalVisible) return;
        const available = await fetchAvailableBookings(currentUser.id);
        if (available && available.length > 0) {
          const freshJob = available.find(job => {
            const declineTime = declinedJobs[job.id];
            if (!declineTime) return true;
            if (job.createdAt) {
              const jobTime = new Date(job.createdAt).getTime();
              return jobTime > declineTime;
            }
            return false;
          });
          if (freshJob) {
            setIncomingJob(freshJob);
            setAlertModalVisible(true);
          }
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [currentUser?.isAvailable, currentUser?.isApproved, alertModalVisible, isAccepting, otpModalVisible, declinedJobs]);

  // Auto-dismiss job alert popup if job becomes unavailable (e.g. timeout / cancelled)
  useEffect(() => {
    let checkInterval;
    if (alertModalVisible && incomingJob) {
      checkInterval = setInterval(async () => {
        const booking = await fetchBookingById(incomingJob.id);
        if (!booking || booking.status?.toUpperCase() !== 'SEARCHING') {
          setAlertModalVisible(false);
          setIncomingJob(null);
          showAlert("Job Expired", "This job is no longer available.");
        }
      }, 3000);
    }
    return () => {
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [alertModalVisible, incomingJob, fetchBookingById]);

  const activeStreamingBookingId = bookings.find(b => b.status === 'active')?.id || null;

  useEffect(() => {
    let cancelled = false;
    let locationSubscription = null;

    const startTracking = async (activeBookingId, providerId) => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== 'granted') {
          showAlert('Location Permission', 'Permission to access location was denied');
          return;
        }

        webSocketService.connect(() => {
          if (!cancelled) {
            console.log('Provider connected to STOMP for location streaming');
          }
        });

        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 3000,
            distanceInterval: 10,
          },
          (location) => {
            if (cancelled) return;
            webSocketService.publishLocation(
              activeBookingId,
              providerId,
              location.coords.latitude,
              location.coords.longitude,
              location.coords.heading || 0
            );
          }
        );

        if (cancelled) {
          sub.remove();
        } else {
          locationSubscription = sub;
        }
      } catch (err) {
        console.error('Failed to start location tracking:', err);
      }
    };

    if (activeStreamingBookingId && currentUser?.id) {
      startTracking(activeStreamingBookingId, currentUser.id);
    } else {
      webSocketService.disconnect();
    }

    return () => {
      cancelled = true;
      if (locationSubscription) {
        locationSubscription.remove();
      }
      webSocketService.disconnect();
    };
  }, [activeStreamingBookingId, currentUser?.id]);

  const isAcceptingRef = useRef(false);
  const isUpdatingRef = useRef(false);
  const isStartingRef = useRef(false);
  const completingJobRef = useRef(null);
  const isSavingProfileRef = useRef(false);
  const isLoggingOutRef = useRef(false);

  const handleAcceptJob = async () => {
    if (isAcceptingRef.current || !incomingJob) return;
    isAcceptingRef.current = true;
    setIsAccepting(true);

    try {
      const result = await acceptBooking(incomingJob.id, currentUser.id);
      setAlertModalVisible(false);
      setIncomingJob(null);
      if (result.success) {
        showAlert("Job Accepted", "New job accepted! Verify user details in Assigned Jobs.");
      } else {
        showAlert("Error", result.error);
      }
    } finally {
      setIsAccepting(false);
      isAcceptingRef.current = false;
    }
  };

  const handleDeclineJob = () => {
    if (isAcceptingRef.current) return;
    if (incomingJob) {
      setDeclinedJobs(prev => ({ ...prev, [incomingJob.id]: Date.now() }));
    }
    setAlertModalVisible(false);
    setIncomingJob(null);
  };

  const toggleStatus = async () => {
    if (isUpdatingRef.current || !currentUser?.id) return;
    isUpdatingRef.current = true;
    setIsUpdating(true);
    try {
      const newStatus = !currentUser.isAvailable;
      const result = await updateProviderStatus(currentUser.id, newStatus);
      if (!result.success) {
        showAlert("Error", result.error);
      }
    } finally {
      setIsUpdating(false);
      isUpdatingRef.current = false;
    }
  };

  const handleOpenOtpModal = (jobId) => {
    if (isStartingRef.current || completingJobRef.current) return;
    setOtpJobId(jobId);
    setStartOtpCode('');
    setOtpModalVisible(true);
  };

  const handleStartJob = async () => {
    if (isStartingRef.current) return;
    if (startOtpCode.trim().length !== 4) {
      showAlert("Invalid Code", "Please enter the 4-digit code from the customer.");
      return;
    }
    isStartingRef.current = true;
    setIsStartingJob(true);
    try {
      const result = await startBooking(otpJobId, currentUser.id, startOtpCode.trim());
      if (result.success) {
        setOtpModalVisible(false);
        setOtpJobId(null);
        setStartOtpCode('');
        showAlert("Success", "Job started successfully!");
      } else {
        showAlert("Error", result.error);
      }
    } finally {
      setIsStartingJob(false);
      isStartingRef.current = false;
    }
  };

  const handleCompleteJob = async (jobId) => {
    if (completingJobRef.current === jobId || completingJobRef.current) return;
    completingJobRef.current = jobId;
    setCompletingJobId(jobId);
    try {
      const result = await completeBooking(jobId, currentUser.id);
      if (result.success) {
        showAlert("Success", "Job completed successfully!");
      } else {
        showAlert("Error", result.error);
      }
    } finally {
      completingJobRef.current = null;
      setCompletingJobId(null);
    }
  };

  const handleSaveProfile = async () => {
    if (isSavingProfileRef.current) return;
    if (!editName.trim() || !editPhone.trim()) {
      showAlert("Error", "Name and phone number are required.");
      return;
    }
    isSavingProfileRef.current = true;
    setIsSavingProfile(true);
    try {
      const profilePayload = {
        name: editName.trim(),
        phone: editPhone.trim(),
        skills: selectedSkills.join(','),
      };
      if (editPassword.trim()) {
        profilePayload.password = editPassword.trim();
      }
      const result = await updateProviderProfile(currentUser.id, profilePayload);
      if (result.success) {
        showAlert("Success", "Profile updated successfully!");
        setEditPassword('');
      } else {
        showAlert("Error", result.error);
      }
    } finally {
      setIsSavingProfile(false);
      isSavingProfileRef.current = false;
    }
  };

  const handleLogout = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      isLoggingOutRef.current = false;
    }
  };

  const toggleSkill = (skillId) => {
    const idStr = String(skillId);
    if (selectedSkills.includes(idStr)) {
      setSelectedSkills(prev => prev.filter(s => s !== idStr));
    } else {
      setSelectedSkills(prev => [...prev, idStr]);
    }
  };

  // Filter bookings based on status for different tabs
  const activeJobs = bookings ? bookings.filter(b => b.status === 'active' || b.status === 'in_progress') : [];
  const completedJobs = bookings ? bookings.filter(b => b.status === 'completed' || b.status === 'cancelled') : [];

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'in_progress': return { bg: COLORS.primary + '15', text: COLORS.primary, label: 'In Progress' };
      case 'active': return { bg: '#ff922b15', text: '#ff922b', label: 'Pending Start' };
      case 'completed': return { bg: COLORS.success + '15', text: COLORS.success, label: 'Completed' };
      default: return { bg: COLORS.textMuted + '15', text: COLORS.textMuted, label: status ? status.toUpperCase() : 'UNKNOWN' };
    }
  };

  const renderBooking = ({ item }) => {
    const badge = getStatusBadgeColor(item.status);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.serviceName}>{item.serviceName}</Text>
          <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusText, { color: badge.text }]}>{badge.label}</Text>
          </View>
        </View>
        <Text style={styles.date}>🕒 {item.scheduledDate ? `${item.scheduledDate} ${item.scheduledTime}` : 'ASAP'}</Text>
        <Text style={styles.address}>📍 {item.address}</Text>
        <Text style={styles.price}>Price: ₹{item.price}</Text>
        {item.notes ? <Text style={styles.notes}>📝 Notes: {item.notes}</Text> : null}

        {/* Render contextual action buttons based on job status */}
        {item.status === 'active' && (
          <TouchableOpacity
            style={[styles.actionBtn, (isStartingJob && otpJobId === item.id) && styles.btnDisabled]}
            onPress={() => handleOpenOtpModal(item.id)}
            disabled={isStartingJob && otpJobId === item.id}
          >
            <Text style={styles.actionBtnText}>🔑 Start Job (Enter OTP)</Text>
          </TouchableOpacity>
        )}
        {item.status === 'in_progress' && (
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: COLORS.success },
              completingJobId === item.id && styles.btnDisabled,
            ]}
            onPress={() => handleCompleteJob(item.id)}
            disabled={completingJobId === item.id}
          >
            {completingJobId === item.id ? (
              <View style={styles.btnLoadingRow}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.actionBtnText}>Completing...</Text>
              </View>
            ) : (
              <Text style={styles.actionBtnText}>✅ Complete Job</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>GharSeva Pro Hub</Text>
          <Text style={styles.proName}>Welcome, {currentUser?.name || 'Provider'}</Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutBtn, isLoggingOut && styles.btnDisabled]}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color={COLORS.danger} />
          ) : (
            <Text style={styles.logoutText}>Logout</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Availability Toggle */}
        <View style={[
          styles.statusSection,
          currentUser?.isAvailable ? styles.statusOnline : styles.statusOffline
        ]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.statusTitle}>
              {currentUser?.isAvailable ? '🟢 Online & Active' : '⚪ Offline & Resting'}
            </Text>
            <Text style={styles.statusSub}>
              {currentUser?.isAvailable ? 'You are visible for customer requests.' : 'Toggle to receive new jobs.'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {isUpdating && <ActivityIndicator size="small" color={COLORS.primary} />}
            <Switch
              value={Boolean(currentUser?.isAvailable)}
              onValueChange={toggleStatus}
              disabled={isUpdating}
              trackColor={{ false: COLORS.border, true: COLORS.success }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Custom Segmented Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'jobs' && styles.tabButtonActive]}
            onPress={() => setActiveTab('jobs')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'jobs' && styles.tabButtonTextActive]}>
              Assigned ({activeJobs.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'profile' && styles.tabButtonActive]}
            onPress={() => setActiveTab('profile')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'profile' && styles.tabButtonTextActive]}>
              Profile & Skills
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'history' && styles.tabButtonActive]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'history' && styles.tabButtonTextActive]}>
              History ({completedJobs.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Contents */}
        <View style={styles.contentSection}>
          {activeTab === 'jobs' && (
            <View>
              {activeJobs.length > 0 ? (
                <FlatList
                  data={activeJobs}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderBooking}
                  scrollEnabled={false}
                  contentContainerStyle={{ paddingBottom: SPACING.lg }}
                />
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>😴</Text>
                  <Text style={styles.emptyText}>No assigned jobs yet.</Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'history' && (
            <View>
              {completedJobs.length > 0 ? (
                <FlatList
                  data={completedJobs}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderBooking}
                  scrollEnabled={false}
                  contentContainerStyle={{ paddingBottom: SPACING.lg }}
                />
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>📂</Text>
                  <Text style={styles.emptyText}>No completed jobs found.</Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'profile' && (
            <View style={styles.profileContainer}>
              <Text style={styles.sectionTitle}>Edit Profile details</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter full name"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={editPhone}
                  onChangeText={setEditPhone}
                  placeholder="Enter phone number"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password (leave empty to keep current)</Text>
                <TextInput
                  style={styles.input}
                  value={editPassword}
                  onChangeText={setEditPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry
                />
              </View>

              <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>My Service Skills</Text>
              <Text style={styles.skillsDesc}>Select services you are qualified to provide:</Text>

              <View style={styles.skillsWrapper}>
                {categories && categories.map(cat => {
                  const isSelected = selectedSkills.includes(String(cat.id));
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.skillChip, isSelected && styles.skillChipActive]}
                      onPress={() => toggleSkill(cat.id)}
                    >
                      <Text style={[styles.skillChipText, isSelected && styles.skillChipTextActive]}>
                        {cat.icon} {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={[styles.saveBtn, isSavingProfile && styles.btnDisabled]}
                onPress={handleSaveProfile}
                disabled={isSavingProfile}
              >
                {isSavingProfile ? (
                  <View style={styles.btnLoadingRow}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.saveBtnText}>Saving...</Text>
                  </View>
                ) : (
                  <Text style={styles.saveBtnText}>Save Profile Updates</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Accept Alert Dialog Modal */}
      <JobAlertModal
        visible={alertModalVisible}
        booking={incomingJob}
        onAccept={handleAcceptJob}
        onDecline={handleDeclineJob}
        loading={isAccepting}
      />

      {/* Start Job OTP verification code overlay modal */}
      <Modal
        visible={otpModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          if (!isStartingJob) setOtpModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🔑</Text>
            <Text style={styles.modalTitle}>Enter Job Start OTP</Text>
            <Text style={styles.modalDesc}>
              Ask the customer for the 4-digit code shown on their booking card to verify and begin job.
            </Text>
            <TextInput
              style={styles.otpInput}
              value={startOtpCode}
              onChangeText={setStartOtpCode}
              placeholder="e.g. 1234"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              editable={!isStartingJob}
              autoFocus
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel, isStartingJob && styles.btnDisabled]}
                onPress={() => setOtpModalVisible(false)}
                disabled={isStartingJob}
              >
                <Text style={styles.modalBtnTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnSubmit, isStartingJob && styles.btnDisabled]}
                onPress={handleStartJob}
                disabled={isStartingJob}
              >
                {isStartingJob ? (
                  <View style={styles.btnLoadingRow}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.modalBtnTextSubmit}>Starting...</Text>
                  </View>
                ) : (
                  <Text style={styles.modalBtnTextSubmit}>Start Job</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Web Notification Modal */}
      <Modal
        visible={notificationModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setNotificationModalVisible(false)}
      >
        <View style={styles.notificationOverlay}>
          <View style={styles.notificationContent}>
            <Text style={styles.notificationTitle}>{notificationTitle}</Text>
            <Text style={styles.notificationMessage}>{notificationMessage}</Text>
            <TouchableOpacity 
              style={styles.notificationBtn} 
              onPress={() => setNotificationModalVisible(false)}
            >
              <Text style={styles.notificationBtnText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border,
    backgroundColor: '#fff'
  },
  greeting: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  proName: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  logoutBtn: { backgroundColor: COLORS.danger + '10', paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.md },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
  
  statusSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    margin: SPACING.lg, padding: SPACING.lg, borderRadius: RADIUS.lg,
    borderWidth: 1
  },
  statusOnline: { backgroundColor: '#e2f9f0', borderColor: '#b3f2db' },
  statusOffline: { backgroundColor: '#f1f3f5', borderColor: '#dee2e6' },
  statusTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  statusSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSoft || '#f8f9fa',
    marginHorizontal: SPACING.lg,
    padding: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: RADIUS.sm },
  tabButtonActive: { backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  tabButtonText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  tabButtonTextActive: { color: COLORS.primary, fontWeight: '700' },

  contentSection: { padding: SPACING.lg },
  
  card: {
    backgroundColor: '#fff', padding: SPACING.lg, borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  serviceName: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.sm },
  statusText: { fontSize: 11, fontWeight: '800' },

  date: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '500', marginBottom: 6 },
  address: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 6 },
  price: { fontSize: 15, fontWeight: '800', color: COLORS.primary, marginBottom: 8 },
  notes: { fontSize: 13, color: COLORS.textMuted, backgroundColor: '#f8f9fa', padding: 8, borderRadius: RADIUS.sm, fontStyle: 'italic' },

  actionBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: 12, alignItems: 'center', marginTop: SPACING.md
  },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  btnDisabled: { opacity: 0.65 },
  btnLoadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },

  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 50, marginBottom: 12 },
  emptyText: { fontSize: 15, color: COLORS.textSecondary, fontWeight: '600' },

  profileContainer: {
    backgroundColor: '#fff', padding: SPACING.lg, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.md },
  skillsDesc: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md },
  inputGroup: { marginBottom: SPACING.md },
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 14,
    color: COLORS.textPrimary, backgroundColor: '#f8f9fa'
  },
  skillsWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.lg },
  skillChip: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.lg,
    backgroundColor: '#f8f9fa'
  },
  skillChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  skillChipText: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  skillChipTextActive: { color: COLORS.primary, fontWeight: '700' },
  
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: 14, alignItems: 'center', marginTop: SPACING.xs
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxWidth: 320, backgroundColor: '#fff', padding: SPACING.lg, borderRadius: RADIUS.lg, alignItems: 'center' },
  modalEmoji: { fontSize: 40, marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  modalDesc: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginBottom: SPACING.md },
  otpInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md,
    width: '100%', paddingVertical: 12, fontSize: 20, fontWeight: '700',
    textAlign: 'center', color: COLORS.textPrimary, backgroundColor: '#f8f9fa',
    letterSpacing: 6, marginBottom: SPACING.lg
  },
  modalBtnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, alignItems: 'center' },
  modalBtnCancel: { backgroundColor: '#f1f3f5' },
  modalBtnTextCancel: { color: COLORS.textSecondary, fontWeight: '700' },
  modalBtnSubmit: { backgroundColor: COLORS.primary },
  modalBtnTextSubmit: { color: '#fff', fontWeight: '700' },

  notificationOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  notificationContent: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  notificationMessage: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  notificationBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignItems: 'center',
    width: '100%',
  },
  notificationBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  }
});
