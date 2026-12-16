import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Modal, Image, ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp, ADMIN_COLORS, SPACING, RADIUS, SHADOW, showAlert } from '@gharseva/shared';

// Tab imports
import OverviewTab from './tabs/OverviewTab';
import UsersTab from './tabs/UsersTab';
import ProsTab from './tabs/ProsTab';
import JobsTab from './tabs/JobsTab';
import CategoriesTab from './tabs/CategoriesTab';
import SupportTab from './tabs/SupportTab';

export default function AdminDashboardScreen({ route, navigation }) {
  const { deleteCategory, deleteService, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'pros' | 'jobs' | 'categories' | 'support'
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Modals for Categories deletion
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Notifications and profile dropdowns
  const [notifVisible, setNotifVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [accountModalVisible, setAccountModalVisible] = useState(false);

  const handleTabChange = async (tabId) => {
    setActiveTab(tabId);
    try {
      await AsyncStorage.setItem('@adminActiveTab', tabId);
    } catch (e) {
      console.error('Error saving active tab:', e);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const logged = await AsyncStorage.getItem('@adminLoggedIn');
        if (logged !== 'true') {
          navigation.replace('AdminLogin');
        } else {
          const storedTab = await AsyncStorage.getItem('@adminActiveTab');
          if (storedTab) {
            setActiveTab(storedTab);
          }
        }
      } catch (e) {
        console.error('Error during checkAuth:', e);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, []);

  const confirmDeleteCategory = (cat) => {
    setDeleteTarget({ type: 'category', data: cat });
    setDeleteConfirmVisible(true);
  };

  const confirmDeleteService = (srv) => {
    setDeleteTarget({ type: 'service', data: srv });
    setDeleteConfirmVisible(true);
  };

  const tabs = [
    { id: 'overview', label: 'Dashboard', icon: '📊' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'pros', label: 'Providers', icon: '💼' },
    { id: 'jobs', label: 'Jobs', icon: '📋' },
    { id: 'categories', label: 'Categories', icon: '📁' },
    { id: 'support', label: 'Support', icon: '💬' },
  ];

  if (checkingAuth) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: ADMIN_COLORS.bgSoft }}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.mainRow}>
        
        {/* ================= LEFT SIDEBAR (Sidewise Navigation) ================= */}
        <View style={styles.sidebar}>
          {/* Logo & Brand Header */}
          <View style={styles.sidebarHeader}>
            <View style={styles.brandBox}>
              <Text style={styles.brandLogoLetter}>S</Text>
            </View>
            <Text style={styles.brandName}>ServiceHub</Text>
          </View>

          {/* Navigation Items (Vertical) */}
          <ScrollView style={styles.sidebarScroll} contentContainerStyle={styles.sidebarScrollContent}>
            {tabs.map((t) => {
              const isActive = activeTab === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.sidebarTabBtn, isActive && styles.sidebarTabBtnActive]}
                  onPress={() => handleTabChange(t.id)}
                >
                  <Text style={[styles.sidebarTabIcon, isActive && styles.sidebarTabIconActive]}>
                    {t.icon}
                  </Text>
                  <Text style={[styles.sidebarTabText, isActive && styles.sidebarTabTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ================= RIGHT CONTENT AREA ================= */}
        <View style={styles.contentColumn}>
          {/* Top Header Actions */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>
                {tabs.find((t) => t.id === activeTab)?.label}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => setNotifVisible(true)} style={styles.actionIconBtn}>
                <Text style={{ fontSize: 16 }}>🔔</Text>
                <View style={styles.notifDot} />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => setProfileVisible(true)} style={styles.profileBtn}>
                <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }} style={styles.profileAvatar} />
                <View style={styles.profileTextWrapper}>
                  <Text style={styles.profileName}>Admin</Text>
                  <Text style={styles.profileRole}>Super Admin</Text>
                </View>
                <Text style={styles.dropdownArrow}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Main Body content */}
          <View style={styles.body}>
            {activeTab === 'overview' && <OverviewTab />}
            {activeTab === 'users' && <UsersTab />}
            {activeTab === 'pros' && <ProsTab />}
            {activeTab === 'jobs' && <JobsTab />}
            {activeTab === 'categories' && (
              <CategoriesTab
                confirmDeleteCategory={confirmDeleteCategory}
                confirmDeleteService={confirmDeleteService}
              />
            )}
            {activeTab === 'support' && <SupportTab />}
          </View>
        </View>

      </View>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteConfirmVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmEmoji}>⚠️</Text>
            <Text style={styles.confirmTitle}>Confirm Delete</Text>
            <Text style={styles.confirmMsg}>
              {deleteTarget?.type === 'category'
                ? `Are you sure you want to delete category "${deleteTarget?.data?.name}"? This will also delete all its service items.`
                : `Are you sure you want to delete service "${deleteTarget?.data?.name}"?`}
            </Text>

            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmBtn, styles.confirmBtnCancel]}
                onPress={() => setDeleteConfirmVisible(false)}
              >
                <Text style={styles.confirmBtnTextCancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmBtn, styles.confirmBtnDelete]}
                onPress={async () => {
                  const target = deleteTarget;
                  setDeleteConfirmVisible(false);
                  if (target.type === 'category') {
                    const res = await deleteCategory(target.data.id);
                    if (!res.success) {
                      showAlert('Error', 'Could not delete category');
                    }
                  } else {
                    const res = await deleteService(target.data.id);
                    if (!res.success) {
                      showAlert('Error', 'Could not delete service');
                    }
                  }
                  // Let CategoriesTab trigger its own refresh
                }}
              >
                <Text style={styles.confirmBtnTextDelete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Mock Notification Modal */}
      <Modal visible={notifVisible} transparent animationType="fade" onRequestClose={() => setNotifVisible(false)}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={() => setNotifVisible(false)}>
          <View style={[styles.dropdownBox, { right: 180, top: 60 }]}>
            <Text style={styles.dropdownHeader}>Notifications</Text>
            <View style={styles.dropdownDivider} />
            <Text style={styles.dropdownMsg}>📢 New provider verification pending</Text>
            <Text style={styles.dropdownMsg}>💬 Customer Leo opened a support ticket</Text>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Mock Profile Modal */}
      <Modal visible={profileVisible} transparent animationType="fade" onRequestClose={() => setProfileVisible(false)}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={() => setProfileVisible(false)}>
          <View style={[styles.dropdownBox, { right: 10, top: 60 }]}>
            <Text style={styles.dropdownHeader}>Admin</Text>
            <View style={styles.dropdownDivider} />
            <TouchableOpacity
              onPress={() => {
                setProfileVisible(false);
                setAccountModalVisible(true);
              }}
            >
              <Text style={styles.dropdownMsg}>👤 My Account</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={async () => {
              setProfileVisible(false);
              await AsyncStorage.removeItem('@adminLoggedIn');
              await AsyncStorage.removeItem('@adminActiveTab');
              navigation.replace('AdminLogin');
            }}>
              <Text style={[styles.dropdownMsg, { color: ADMIN_COLORS.danger }]}>🚪 Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      {/* Admin Profile Details Modal */}
      <Modal
        visible={accountModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAccountModalVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.accountModalBox}>
            <View style={styles.accountModalHeader}>
              <Text style={styles.accountModalTitle}>Admin Account Details</Text>
              <TouchableOpacity onPress={() => setAccountModalVisible(false)} style={styles.closeModalBtn}>
                <Text style={{ fontSize: 18, color: ADMIN_COLORS.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.accountProfileSection}>
              <View style={styles.largeAvatar}>
                <Text style={styles.largeAvatarText}>A</Text>
              </View>
              <Text style={styles.accountName}>Admin</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>System Administrator</Text>
              </View>
            </View>

            <View style={styles.accountDetailsList}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email Address</Text>
                <Text style={styles.detailValue}>{currentUser?.email || 'admin@servicehub.com'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account Type</Text>
                <Text style={styles.detailValue}>Super Admin</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Database Status</Text>
                <Text style={[styles.detailValue, { color: ADMIN_COLORS.accent, fontWeight: '700' }]}>ACTIVE</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>System Role</Text>
                <Text style={styles.detailValue}>Full Access Policies (Read/Write/Delete)</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.accountCloseBtn} onPress={() => setAccountModalVisible(false)}>
              <Text style={styles.accountCloseBtnText}>Close Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bgSoft,
  },
  mainRow: {
    flex: 1,
    flexDirection: 'row',
  },
  
  // ================= SIDEBAR STYLES =================
  sidebar: {
    width: 240,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRightWidth: 1,
    borderRightColor: ADMIN_COLORS.border,
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarHeader: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  brandBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoLetter: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
    marginLeft: 10,
  },
  sidebarScroll: {
    flex: 1,
  },
  sidebarScrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 20,
    gap: 6,
  },
  sidebarTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: 'transparent',
  },
  sidebarTabBtnActive: {
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  sidebarTabIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  sidebarTabIconActive: {
    fontWeight: 'bold',
  },
  sidebarTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  sidebarTabTextActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  sidebarFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border,
  },
  backBtn: {
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: ADMIN_COLORS.bgSoft,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  backIcon: {
    fontSize: 12,
    fontWeight: '700',
    color: ADMIN_COLORS.textSecondary,
  },

  // ================= CONTENT COLUMN STYLES =================
  contentColumn: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    height: 64,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  actionIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgSoft,
    position: 'relative',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  notifDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ADMIN_COLORS.danger,
    borderWidth: 1.5,
    borderColor: ADMIN_COLORS.bgSoft,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  profileTextWrapper: {
    marginLeft: 8,
    marginRight: 6,
  },
  profileName: {
    fontSize: 12,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  profileRole: {
    fontSize: 10,
    color: ADMIN_COLORS.textMuted,
  },
  dropdownArrow: {
    fontSize: 9,
    color: ADMIN_COLORS.textMuted,
    marginLeft: 4,
    marginRight: 4,
  },
  body: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBox: {
    width: '90%',
    maxWidth: 340,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
  },
  confirmEmoji: { fontSize: 32, marginBottom: SPACING.sm },
  confirmTitle: { fontSize: 16, fontWeight: '800', color: ADMIN_COLORS.textPrimary, marginBottom: 8 },
  confirmMsg: { fontSize: 13, color: ADMIN_COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  confirmActions: { flexDirection: 'row', gap: 12, width: '100%' },
  confirmBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  confirmBtnCancel: { backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border },
  confirmBtnDelete: { backgroundColor: ADMIN_COLORS.danger },
  confirmBtnTextCancel: { color: ADMIN_COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  confirmBtnTextDelete: { color: '#fff', fontWeight: '700', fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  dropdownBox: {
    position: 'absolute',
    width: 250,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: SPACING.md,
    ...SHADOW.md,
  },
  dropdownHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: ADMIN_COLORS.border,
    marginVertical: SPACING.sm,
  },
  dropdownMsg: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    paddingVertical: 6,
  },
  accountModalBox: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.lg,
  },
  accountModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    paddingBottom: SPACING.sm,
  },
  accountModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  closeModalBtn: {
    padding: 4,
  },
  accountProfileSection: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  largeAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: ADMIN_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  largeAvatarText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  accountName: {
    fontSize: 18,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
    marginBottom: 4,
  },
  roleBadge: {
    backgroundColor: ADMIN_COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  roleBadgeText: {
    fontSize: 11,
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  accountDetailsList: {
    gap: 12,
    marginVertical: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '30',
    paddingBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
    fontWeight: '600',
  },
  accountCloseBtn: {
    backgroundColor: ADMIN_COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  accountCloseBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
});
