import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL, showAlert } from '@gharseva/shared';

export default function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Banned'
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserBookings, setSelectedUserBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [userReviews, setUserReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [detailTab, setDetailTab] = useState('bookings'); // 'bookings' | 'payments' | 'reviews'

  const [statusMenuUser, setStatusMenuUser] = useState(null);

  const fetchUsers = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/users?status=${filter}`);
      if (!res.ok) throw new Error(`Failed to fetch users (${res.status})`);
      const usersData = await res.json();
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers('All');
  }, []);

  const handleSelectUser = async (user) => {
    setSelectedUser(user);
    setBookingsLoading(true);
    setReviewsLoading(true);
    
    // Fetch Bookings
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/user/${user.id}`);
      if (response.ok) {
        const bookingsData = await response.json();
        setSelectedUserBookings(bookingsData || []);
      } else {
        setSelectedUserBookings([]);
      }
    } catch (e) {
      console.error('Error fetching user bookings:', e);
      setSelectedUserBookings([]);
    } finally {
      setBookingsLoading(false);
    }

    // Fetch Reviews
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${user.id}/reviews`);
      if (response.ok) {
        const reviewsData = await response.json();
        setUserReviews(reviewsData || []);
      } else {
        setUserReviews([]);
      }
    } catch (e) {
      console.error('Error fetching user reviews:', e);
      setUserReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const changeUserStatus = async (userId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus.toUpperCase() }),
      });
      if (response.ok) {
        setUsers((prevUsers) =>
          prevUsers.map((u) => (u.id === userId ? { ...u, status: newStatus.toUpperCase() } : u))
        );
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser((prev) => ({ ...prev, status: newStatus.toUpperCase() }));
        }
      } else {
        showAlert('Error', 'Failed to update user status');
      }
    } catch (e) {
      console.error('Error updating user status:', e);
      showAlert('Error', e.message || 'Network error updating user status');
    }
  };

  const getStatus = (user) => {
    const raw = user?.status || 'ACTIVE';
    switch (raw.toUpperCase()) {
      case 'ACTIVE': return 'Active';
      case 'BANNED': return 'Banned';
      case 'DEACTIVATED': return 'Deactivated';
      case 'DELETED': return 'Deleted';
      default: return 'Active';
    }
  };

  const getStatusBadgeStyles = (status) => {
    switch (status) {
      case 'Active':
        return { bg: 'rgba(16, 185, 129, 0.15)', text: ADMIN_COLORS.accent };
      case 'Banned':
        return { bg: 'rgba(244, 63, 94, 0.15)', text: ADMIN_COLORS.danger };
      case 'Deactivated':
        return { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' };
      case 'Deleted':
        return { bg: 'rgba(107, 114, 128, 0.15)', text: '#6b7280' };
      default:
        return { bg: 'rgba(16, 185, 129, 0.15)', text: ADMIN_COLORS.accent };
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name && u.name.toLowerCase().includes(search.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(search.toLowerCase())) ||
      (u.phone && u.phone.includes(search));

    return matchesSearch;
  });

  const renderUserRow = ({ item }) => {
    const status = getStatus(item);
    const badgeStyles = getStatusBadgeStyles(status);
    return (
      <View style={styles.row}>
        <TouchableOpacity style={styles.rowClickArea} onPress={() => handleSelectUser(item)}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name?.charAt(0).toUpperCase() || 'U'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: SPACING.md }}>
            <Text style={styles.name}>{item.name || 'Anonymous User'}</Text>
            <Text style={styles.email}>{item.email || item.phone}</Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.rightActionsRow}>
          <View style={[styles.badge, { marginRight: SPACING.sm, backgroundColor: badgeStyles.bg }]}>
            <Text style={[styles.badgeText, { color: badgeStyles.text }]}>
              {status}
            </Text>
          </View>
          
          <TouchableOpacity 
            style={[
              styles.actionBanBtn,
              { backgroundColor: ADMIN_COLORS.bgSoft }
            ]} 
            onPress={() => setStatusMenuUser(item)}
          >
            <Text style={[
              styles.actionBanBtnText,
              { color: ADMIN_COLORS.textSecondary }
            ]}>
              Status ⚙️
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
        <Text style={styles.loadingText}>Loading Users list...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search and Filters */}
      <View style={styles.filterRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search name, email or phone..."
          placeholderTextColor={ADMIN_COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs}>
          {['All', 'Active', 'Banned', 'Deactivated', 'Deleted'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTabBtn, statusFilter === tab && styles.filterTabBtnActive]}
              onPress={() => {
                setStatusFilter(tab);
                fetchUsers(tab);
              }}
            >
              <Text style={[styles.filterTabText, statusFilter === tab && styles.filterTabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* User List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderUserRow}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 32, marginBottom: SPACING.sm }}>👥</Text>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* User Details Modal (Floating Card In Between) */}
      <Modal
        visible={!!selectedUser}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setSelectedUser(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>User Profile</Text>
              <TouchableOpacity onPress={() => setSelectedUser(null)} style={styles.closeBtn}>
                <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedUser && (
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
                {/* Profile Card */}
                <View style={styles.profileSection}>
                  <View style={styles.largeAvatar}>
                    <Text style={{ fontSize: 28, color: ADMIN_COLORS.primary, fontWeight: '800' }}>
                      {selectedUser.name?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                  </View>
                  <Text style={styles.profileName}>{selectedUser.name || 'Anonymous User'}</Text>
                  <Text style={styles.profileId}>ID: U-{selectedUser.id}</Text>

                  <View style={styles.detailsBox}>
                    <Text style={styles.detailItem}>📧 {selectedUser.email || 'N/A'}</Text>
                    <Text style={styles.detailItem}>📱 {selectedUser.phone || 'N/A'}</Text>
                    <Text style={styles.detailItem}>📍 {selectedUser.address || 'No address registered'}</Text>
                  </View>

                  {/* Actions */}
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: ADMIN_COLORS.bgSoft },
                    ]}
                    onPress={() => setStatusMenuUser(selectedUser)}
                  >
                    <Text
                      style={{
                        fontWeight: '700',
                        color: ADMIN_COLORS.textPrimary,
                      }}
                    >
                      ⚙️ Manage User Status
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Sub tabs */}
                <View style={styles.subTabRow}>
                  {['bookings', 'payments', 'reviews'].map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.subTabBtn, detailTab === t && styles.subTabBtnActive]}
                      onPress={() => setDetailTab(t)}
                    >
                      <Text style={[styles.subTabText, detailTab === t && styles.subTabTextActive]}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Sub tab content */}
                <View style={{ padding: SPACING.md }}>
                  {detailTab === 'bookings' && (
                    <View style={{ gap: SPACING.sm }}>
                      {bookingsLoading ? (
                        <ActivityIndicator color={ADMIN_COLORS.primary} style={{ marginVertical: 20 }} />
                      ) : selectedUserBookings.length === 0 ? (
                        <Text style={styles.tabEmpty}>No bookings found</Text>
                      ) : (
                        selectedUserBookings.map((b) => (
                          <View key={b.id} style={styles.bookingItem}>
                            <View>
                              <Text style={styles.bookingService}>{b.serviceName || b.categoryName || 'Service Job'}</Text>
                              <Text style={styles.bookingDate}>ID: {b.id} • {b.scheduledDate || 'Instant'}</Text>
                            </View>
                            <Text style={styles.bookingPrice}>₹{b.price}</Text>
                          </View>
                        ))
                      )}
                    </View>
                  )}

                  {detailTab === 'payments' && (
                    <View style={{ gap: SPACING.sm }}>
                      <View style={styles.bookingItem}>
                        <Text style={styles.bookingService}>💳 Visa ending in 4242</Text>
                        <Text style={styles.bookingDate}>Expires 12/28</Text>
                      </View>
                      <View style={styles.bookingItem}>
                        <Text style={styles.bookingService}>💳 GPay Wallet</Text>
                        <Text style={styles.bookingDate}>Default</Text>
                      </View>
                    </View>
                  )}

                  {detailTab === 'reviews' && (
                    <View style={{ gap: SPACING.sm }}>
                      {reviewsLoading ? (
                        <ActivityIndicator color={ADMIN_COLORS.primary} style={{ marginVertical: 20 }} />
                      ) : userReviews.length === 0 ? (
                        <Text style={styles.tabEmpty}>No reviews found</Text>
                      ) : (
                        userReviews.map((r) => {
                          const stars = '⭐'.repeat(r.rating || 5);
                          return (
                            <View key={r.id} style={styles.reviewItem}>
                              <Text style={styles.reviewStars}>{stars} {r.rating}.0</Text>
                              <Text style={styles.reviewText}>"{r.feedback || 'No feedback left'}"</Text>
                              <Text style={styles.reviewAuthor}>To: {r.pro?.name || 'Provider'}</Text>
                            </View>
                          );
                        })
                      )}
                    </View>
                  )}
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Status Selection Menu Modal */}
      <Modal
        visible={!!statusMenuUser}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setStatusMenuUser(null)}
      >
        <View style={styles.menuOverlay}>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Change Status for {statusMenuUser?.name || 'User'}</Text>
            
            {['Active', 'Banned', 'Deactivated', 'Deleted'].map((status) => {
              const currentStatus = getStatus(statusMenuUser);
              const isCurrent = currentStatus === status;
              return (
                <TouchableOpacity
                  key={status}
                  style={[styles.menuItem, isCurrent && styles.menuItemActive]}
                  onPress={() => {
                    changeUserStatus(statusMenuUser.id, status);
                    setStatusMenuUser(null);
                  }}
                >
                  <Text style={[styles.menuItemText, isCurrent && styles.menuItemTextActive]}>
                    {status} {isCurrent && '✓'}
                  </Text>
                </TouchableOpacity>
              );
            })}
            
            <TouchableOpacity style={styles.menuCancelBtn} onPress={() => setStatusMenuUser(null)}>
              <Text style={styles.menuCancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  rowClickArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  actionBanBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBanBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  container: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    backgroundColor: ADMIN_COLORS.bgCard,
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
    width: '80%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  menuItem: {
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '20',
    alignItems: 'center',
  },
  menuItemActive: {
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  menuItemText: {
    fontSize: 14,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '600',
  },
  menuItemTextActive: {
    color: ADMIN_COLORS.primary,
  },
  menuCancelBtn: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.sm,
  },
  menuCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textMuted,
  },
  filterRow: {
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
  },
  filterTabs: {
    flexDirection: 'row',
  },
  filterTabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginRight: 8,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  filterTabBtnActive: {
    backgroundColor: ADMIN_COLORS.primaryLight,
    borderColor: ADMIN_COLORS.primary + '30',
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  filterTabTextActive: {
    color: ADMIN_COLORS.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '40',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ADMIN_COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: ADMIN_COLORS.primary,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  email: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  statusCol: {
    alignItems: 'flex-end',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 14,
    color: ADMIN_COLORS.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)', // Slate-900 transparent tint
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalContent: {
    width: '90%',
    maxWidth: 480,
    maxHeight: '85%',
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    paddingTop: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  closeBtn: {
    padding: 6,
  },
  profileSection: {
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '50',
  },
  largeAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: ADMIN_COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  profileId: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  detailsBox: {
    width: '100%',
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '40',
    gap: 8,
  },
  detailItem: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
  },
  actionBtn: {
    width: '100%',
    padding: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  subTabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  subTabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  subTabBtnActive: {
    borderBottomColor: ADMIN_COLORS.primary,
  },
  subTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  subTabTextActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  tabEmpty: {
    textAlign: 'center',
    color: ADMIN_COLORS.textMuted,
    paddingVertical: 20,
    fontSize: 13,
  },
  bookingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '50',
  },
  bookingService: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  bookingDate: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  bookingPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  reviewItem: {
    padding: SPACING.md,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '50',
  },
  reviewStars: {
    fontSize: 12,
    fontWeight: '700',
    color: ADMIN_COLORS.warning,
  },
  reviewText: {
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
    fontStyle: 'italic',
    marginTop: 6,
  },
  reviewAuthor: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 6,
    textAlign: 'right',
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
});
