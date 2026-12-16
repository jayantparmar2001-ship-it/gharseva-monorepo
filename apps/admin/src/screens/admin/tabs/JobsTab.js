import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Modal, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useApp, ADMIN_COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL, showAlert } from '@gharseva/shared';

export default function JobsTab() {
  const { cancelBooking, completeBooking, updateBookingStatus } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [search, setSearch] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/bookings`);
      if (response.ok) {
        const bookingsData = await response.json();
        setBookings(bookingsData || []);
      }
    } catch (e) {
      console.error('Error fetching bookings:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDragStart = (e, jobId) => {
    if (e.dataTransfer) {
      e.dataTransfer.setData("text/plain", jobId.toString());
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, columnKey) => {
    e.preventDefault();
    if (!e.dataTransfer) return;
    const jobIdStr = e.dataTransfer.getData("text/plain");
    if (!jobIdStr) return;
    const bookingId = parseInt(jobIdStr, 10);
    if (isNaN(bookingId)) return;

    let targetStatus = '';
    if (columnKey === 'pending') {
      targetStatus = 'searching';
    } else if (columnKey === 'active') {
      targetStatus = 'in_progress';
    } else if (columnKey === 'completed') {
      targetStatus = 'completed';
    } else if (columnKey === 'cancelled') {
      targetStatus = 'cancelled';
    }

    if (!targetStatus) return;

    setLoading(true);
    try {
      if (targetStatus === 'cancelled') {
        await cancelBooking(bookingId);
        showAlert('Success', `Booking ${bookingId} cancelled.`);
      } else if (targetStatus === 'completed') {
        const res = await completeBooking(bookingId);
        if (res.success) {
          showAlert('Success', `Booking ${bookingId} marked as completed.`);
        } else {
          showAlert('Error', res.error || 'Failed to complete job');
        }
      } else {
        const res = await updateBookingStatus(bookingId, targetStatus);
        if (res.success) {
          showAlert('Success', `Booking ${bookingId} status updated to ${targetStatus}.`);
        } else {
          showAlert('Error', res.error || 'Failed to update status');
        }
      }
      fetchBookings();
    } catch (err) {
      console.error('Error updating booking status via drag & drop:', err);
      showAlert('Error', err.message || 'Error updating status');
    } finally {
      setLoading(false);
    }
  };

  // Group bookings into columns
  const getColumnData = (columnKey) => {
    return bookings.filter((b) => {
      const matchesSearch =
        (b.id && b.id.toString().includes(search)) ||
        (b.serviceName && b.serviceName.toLowerCase().includes(search.toLowerCase())) ||
        (b.user?.name && b.user.name.toLowerCase().includes(search.toLowerCase())) ||
        (b.pro?.name && b.pro.name.toLowerCase().includes(search.toLowerCase()));

      if (!matchesSearch) return false;

      const status = b.status?.toLowerCase();
      if (columnKey === 'pending') {
        return status === 'searching' || status === 'upcoming' || status === 'pending';
      }
      if (columnKey === 'active') {
        return status === 'active' || status === 'in_progress';
      }
      if (columnKey === 'completed') {
        return status === 'completed';
      }
      if (columnKey === 'cancelled') {
        return status === 'cancelled';
      }
      return false;
    });
  };

  const columns = [
    { key: 'pending', title: 'Pending', color: '#FFA502' },
    { key: 'active', title: 'In Progress', color: '#6366f1' },
    { key: 'completed', title: 'Completed', color: '#10b981' },
    { key: 'cancelled', title: 'Cancelled', color: '#f43f5e' },
  ];

  const handleUpdateStatus = async () => {
    if (!selectedJob) return;
    const bookingId = selectedJob.id;
    const status = newStatus.toLowerCase();

    try {
      if (status === 'cancelled') {
        await cancelBooking(bookingId);
        showAlert('Success', `Booking ${bookingId} cancelled successfully.`);
      } else if (status === 'completed') {
        const res = await completeBooking(bookingId);
        if (res.success) {
          showAlert('Success', `Booking ${bookingId} marked as completed.`);
        } else {
          showAlert('Error', res.error || 'Failed to complete job');
        }
      } else {
        const targetStatus = status === 'pending' ? 'searching' : status === 'in progress' ? 'in_progress' : status;
        const res = await updateBookingStatus(bookingId, targetStatus);
        if (res.success) {
          showAlert('Success', `Booking ${bookingId} status updated to ${newStatus}.`);
        } else {
          showAlert('Error', res.error || 'Failed to update status');
        }
      }
      setSelectedJob(null);
      fetchBookings();
    } catch (e) {
      showAlert('Error', e.message || 'Failed to update status');
    }
  };

  const renderJobCard = (item) => {
    if (Platform.OS === 'web') {
      return (
        <div
          key={item.id}
          style={{
            backgroundColor: ADMIN_COLORS.bgCard,
            borderRadius: RADIUS.sm,
            padding: SPACING.sm,
            borderWidth: 1,
            borderStyle: 'solid',
            borderColor: ADMIN_COLORS.border + '80',
            cursor: 'grab',
            marginBottom: SPACING.sm,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            userSelect: 'none',
          }}
          draggable={true}
          onDragStart={(e) => handleDragStart(e, item.id)}
          onClick={() => {
            setSelectedJob(item);
            setNewStatus(item.status);
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: '700', color: ADMIN_COLORS.textMuted }}>ID: {item.id}</span>
            <span style={{ fontSize: 14 }}>{item.categoryIcon || '🔧'}</span>
          </div>
          <div style={{ fontSize: 13, fontWeight: '700', color: ADMIN_COLORS.textPrimary, marginBottom: 4 }}>{item.serviceName || item.categoryId}</div>
          <div style={{ fontSize: 11, color: ADMIN_COLORS.textSecondary, marginTop: 2 }}>👤 Cust: {item.user?.name || 'Customer'}</div>
          <div style={{ fontSize: 11, color: ADMIN_COLORS.textSecondary, marginTop: 2 }}>💼 Pro: {item.pro?.name || 'Searching...'}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.sm, borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: ADMIN_COLORS.border + '30', paddingTop: 6 }}>
            <span style={{ fontSize: 13, fontWeight: '800', color: ADMIN_COLORS.textPrimary }}>₹{item.price}</span>
            <span style={{ fontSize: 10, color: ADMIN_COLORS.textMuted }}>{item.scheduledDate || 'Instant'}</span>
          </div>
        </div>
      );
    }

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.jobCard}
        onPress={() => {
          setSelectedJob(item);
          setNewStatus(item.status);
        }}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.jobId}>ID: {item.id}</Text>
          <Text style={styles.jobIcon}>{item.categoryIcon || '🔧'}</Text>
        </View>
        <Text style={styles.serviceName}>{item.serviceName || item.categoryId}</Text>
        <Text style={styles.proName}>👤 Cust: {item.user?.name || 'Customer'}</Text>
        <Text style={styles.proName}>💼 Pro: {item.pro?.name || 'Searching...'}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>₹{item.price}</Text>
          <Text style={styles.date}>{item.scheduledDate || 'Instant'}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderJobRow = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.listRow}
        onPress={() => {
          setSelectedJob(item);
          setNewStatus(item.status);
        }}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 16 }}>{item.categoryIcon || '🔧'}</Text>
            <Text style={styles.serviceName}>{item.serviceName || item.categoryId}</Text>
          </View>
          <Text style={styles.rowSub}>
            ID: {item.id} • Cust: {item.user?.name || 'User'} • Pro: {item.pro?.name || 'None'}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.price}>₹{item.price}</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.status === 'completed'
                    ? 'rgba(16, 185, 129, 0.15)'
                    : item.status === 'cancelled'
                    ? 'rgba(244, 63, 94, 0.15)'
                    : 'rgba(245, 158, 11, 0.15)',
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    item.status === 'completed'
                      ? ADMIN_COLORS.accent
                      : item.status === 'cancelled'
                      ? ADMIN_COLORS.danger
                      : ADMIN_COLORS.warning,
                },
              ]}
            >
              {item.status?.toUpperCase()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
        <Text style={styles.loadingText}>Loading Jobs list...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header filters */}
      <View style={styles.filterRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search jobs, customers, pros..."
          placeholderTextColor={ADMIN_COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === 'board' && styles.toggleBtnActive]}
            onPress={() => setViewMode('board')}
          >
            <Text style={[styles.toggleText, viewMode === 'board' && styles.toggleTextActive]}>Board</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>List</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {viewMode === 'board' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
          <View style={styles.boardContainer}>
            {columns.map((col) => {
              const colJobs = getColumnData(col.key);
              if (Platform.OS === 'web') {
                return (
                  <div
                    key={col.key}
                    style={{
                      width: 250,
                      backgroundColor: ADMIN_COLORS.bgSoft,
                      borderRadius: RADIUS.md,
                      padding: SPACING.sm,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: ADMIN_COLORS.border,
                      display: 'flex',
                      flexDirection: 'column',
                      marginRight: SPACING.md,
                    }}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, col.key)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm, paddingLeft: 4, paddingRight: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: '800', color: ADMIN_COLORS.textPrimary }}>{col.title}</span>
                      <div style={{ 
                        padding: '2px 8px', 
                        borderRadius: 10, 
                        minWidth: 20, 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        backgroundColor: col.key === 'completed' ? ADMIN_COLORS.accent : col.color 
                      }}>
                        <span style={{ fontSize: 10, fontWeight: '900', color: '#fff', lineHeight: 1 }}>{colJobs.length}</span>
                      </div>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: SPACING.sm, minHeight: 400 }}>
                      {colJobs.length === 0 ? (
                        <div style={{ textAlign: 'center', color: ADMIN_COLORS.textMuted, fontSize: 12, marginTop: 20 }}>No jobs</div>
                      ) : (
                        colJobs.map(renderJobCard)
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <View
                  key={col.key}
                  style={styles.kanbanColumn}
                >
                  <View style={styles.columnHeader}>
                    <Text style={styles.columnTitle}>{col.title}</Text>
                    <View style={[styles.countBadge, { backgroundColor: col.key === 'completed' ? ADMIN_COLORS.accent : col.color }]}>
                      <Text style={styles.countText}>{colJobs.length}</Text>
                    </View>
                  </View>
                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.columnContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {colJobs.length === 0 ? (
                      <Text style={styles.columnEmpty}>No jobs</Text>
                    ) : (
                      colJobs.map(renderJobCard)
                    )}
                  </ScrollView>
                </View>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={bookings.filter((b) => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return (
              (b.id && b.id.toString().includes(search)) ||
              (b.serviceName && b.serviceName.toLowerCase().includes(q)) ||
              (b.user?.name && b.user.name.toLowerCase().includes(q)) ||
              (b.pro?.name && b.pro.name.toLowerCase().includes(q))
            );
          })}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderJobRow}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ fontSize: 32, marginBottom: SPACING.sm }}>📋</Text>
              <Text style={styles.emptyText}>No bookings found</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {/* Edit Job Status Modal */}
      <Modal
        visible={!!selectedJob}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setSelectedJob(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Change Job Status</Text>
            <Text style={styles.modalSubTitle}>ID: {selectedJob?.id}</Text>

            <View style={styles.statusOptions}>
              {['Pending', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[styles.statusOptionBtn, newStatus?.toLowerCase() === st.toLowerCase() && styles.statusOptionActive]}
                  onPress={() => setNewStatus(st)}
                >
                  <Text style={[styles.statusOptionText, newStatus?.toLowerCase() === st.toLowerCase() && styles.statusOptionTextActive]}>
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedJob(null)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateStatus}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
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
  toggleRow: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.sm,
    padding: 2,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm - 2,
  },
  toggleBtnActive: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderColor: ADMIN_COLORS.border,
    borderWidth: 1,
    ...SHADOW.sm,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  toggleTextActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  boardContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  kanbanColumn: {
    width: 250,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingHorizontal: 4,
  },
  columnTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  countText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#fff',
  },
  columnContent: {
    gap: SPACING.sm,
    paddingBottom: 20,
  },
  columnEmpty: {
    textAlign: 'center',
    color: ADMIN_COLORS.textMuted,
    fontSize: 12,
    marginTop: 20,
  },
  jobCard: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '80',
    ...SHADOW.sm,
    ...Platform.select({
      web: {
        cursor: 'grab',
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  jobId: {
    fontSize: 11,
    fontWeight: '700',
    color: ADMIN_COLORS.textMuted,
  },
  jobIcon: {
    fontSize: 14,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
    marginBottom: 4,
  },
  proName: {
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border + '30',
    paddingTop: 6,
  },
  price: {
    fontSize: 13,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  date: {
    fontSize: 10,
    color: ADMIN_COLORS.textMuted,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '40',
  },
  rowSub: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 14,
    color: ADMIN_COLORS.textMuted,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    maxWidth: 320,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
  },
  modalSubTitle: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  statusOptions: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statusOptionBtn: {
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.bgSoft,
  },
  statusOptionActive: {
    borderColor: ADMIN_COLORS.primary,
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  statusOptionTextActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  cancelBtnText: {
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.primary,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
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
