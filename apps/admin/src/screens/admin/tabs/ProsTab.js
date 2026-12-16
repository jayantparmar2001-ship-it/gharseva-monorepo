import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Alert as RNAlert, ScrollView, ActivityIndicator, Modal, Platform
} from 'react-native';
import { useApp, ADMIN_COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL } from '@gharseva/shared';

const AdminIcon = ({ type, size = 16, color = 'currentColor' }) => {
  if (Platform.OS === 'web') {
    if (type === 'add') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      );
    }
    if (type === 'pencil') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9"></path>
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
        </svg>
      );
    }
    if (type === 'trash') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      );
    }
  }

  const chars = { add: '+', pencil: '✎', trash: '🗑' };
  return <Text style={{ fontSize: size, color }}>{chars[type] || ''}</Text>;
};

export default function ProsTab() {
  const {
    approveProvider, rejectProvider, softDeleteProvider,
    suspendProvider, activateProvider,
    addCategoryMapping, deleteCategoryMapping,
    categories, fetchCategories
  } = useApp();

  const [pros, setPros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('all'); // 'all' | 'pending'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [allProsCount, setAllProsCount] = useState(0);
  const [pendingProsCount, setPendingProsCount] = useState(0);

  const [confirmDialog, setConfirmDialog] = useState(null);

  // Override Alert for this screen
  const Alert = {
    alert: (title, message, buttons) => {
      if (Platform.OS === 'web') {
        setConfirmDialog({ title, message, buttons });
      } else {
        RNAlert.alert(title, message, buttons);
      }
    }
  };

  // Mapping manager state
  const [mappingModalVisible, setMappingModalVisible] = useState(false);
  const [selectedPro, setSelectedPro] = useState(null);
  const [mappingActionLoading, setMappingActionLoading] = useState(false);

  const fetchPros = async (newTab = tab) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/pros?filter=${newTab}`);
      if (response.ok) {
        const prosData = await response.json();
        setPros(prosData || []);
      }
    } catch (e) {
      console.error('Error fetching providers:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros`);
      if (response.ok) {
        const data = await response.json();
        const appCount = data.filter((p) => p.isApproved === true || p.verification === 'Verified').length;
        const penCount = data.filter((p) => p.isApproved !== true && p.verification !== 'Verified' && p.verification !== 'Rejected').length;
        setAllProsCount(appCount);
        setPendingProsCount(penCount);
      }
    } catch (e) {
      console.error('Error fetching counts:', e);
    }
  };

  const refreshData = async () => {
    await fetchPros(tab);
    await fetchCounts();
  };

  useEffect(() => {
    fetchPros('all');
    fetchCounts();
    fetchCategories();
  }, []);

  // Categories list for filtering
  const categoriesList = ['All', ...new Set(pros.map((p) => p.skills).filter(Boolean))];

  const filteredPros = pros.filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.skills?.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  });

  // ===== HANDLERS =====
  const handleApprove = async (id, name) => {
    Alert.alert('Approve Provider', `Are you sure you want to approve ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          setLoading(true);
          try {
            const res = await approveProvider(id);
            if (res.success) {
              Alert.alert('Success', 'Provider approved and notified!');
              await refreshData();
            } else {
              Alert.alert('Error', res.error || 'Failed to approve provider');
            }
          } catch (e) {
            Alert.alert('Error', e.message || 'Error occurred during approval');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleReject = async (id, name) => {
    Alert.alert('Reject Provider', `Are you sure you want to reject and delete application for ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            const res = await rejectProvider(id);
            if (res.success) {
              Alert.alert('Success', 'Provider application rejected and deleted.');
              await refreshData();
            } else {
              Alert.alert('Error', res.error || 'Failed to reject provider');
            }
          } catch (e) {
            Alert.alert('Error', e.message || 'Error occurred during deletion');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleSuspend = async (id, name) => {
    Alert.alert('Suspend Provider', `Suspend ${name}? They will not be able to receive new jobs.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Suspend',
        style: 'destructive',
        onPress: async () => {
          const res = await suspendProvider(id);
          if (res.success) {
            Alert.alert('Success', 'Provider suspended.');
            refreshData();
          } else {
            Alert.alert('Error', res.error || 'Failed to suspend provider');
          }
        },
      },
    ]);
  };

  const handleActivate = async (id, name) => {
    Alert.alert('Activate Provider', `Reactivate ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Activate',
        onPress: async () => {
          const res = await activateProvider(id);
          if (res.success) {
            Alert.alert('Success', 'Provider activated.');
            refreshData();
          } else {
            Alert.alert('Error', res.error || 'Failed to activate provider');
          }
        },
      },
    ]);
  };

  const handleSoftDelete = async (id, name) => {
    Alert.alert('Delete Provider', `Soft-delete ${name}? This will hide them from all lists.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const res = await softDeleteProvider(id);
          if (res.success) {
            Alert.alert('Success', 'Provider deleted.');
            refreshData();
          } else {
            Alert.alert('Error', res.error || 'Failed to delete provider');
          }
        },
      },
    ]);
  };

  // ===== CATEGORY MAPPING LOGIC =====
  const toggleMapping = async (categoryId, serviceItemId) => {
    if (!selectedPro) return;

    // 1. Compute and Apply Optimistic Mappings Update
    const category = categories.find(c => String(c.id) === String(categoryId));
    let newMappings = [...(selectedPro.categoryMappings || [])];

    if (serviceItemId === null) {
      const isCategoryMapped = selectedPro.categoryMappings?.some(
        m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
      );

      if (isCategoryMapped) {
        // Remove parent and all child mappings
        newMappings = newMappings.filter(m => String(m.categoryId) !== String(categoryId));
      } else {
        // Add parent mapping if not present
        if (!newMappings.some(m => String(m.categoryId) === String(categoryId) && !m.serviceItemId)) {
          newMappings.push({ categoryId, serviceItemId: null });
        }
        // Add all subcategory mappings
        if (category && category.services) {
          category.services.forEach(sub => {
            if (!newMappings.some(m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(sub.id))) {
              newMappings.push({ categoryId, serviceItemId: sub.id });
            }
          });
        }
      }
    } else {
      const isCategoryMapped = selectedPro.categoryMappings?.some(
        m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
      );

      if (isCategoryMapped) {
        // Remove parent category mapping
        newMappings = newMappings.filter(m => !(String(m.categoryId) === String(categoryId) && !m.serviceItemId));
        // Add all other subcategories
        if (category && category.services) {
          category.services.forEach(sub => {
            if (String(sub.id) !== String(serviceItemId)) {
              if (!newMappings.some(m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(sub.id))) {
                newMappings.push({ categoryId, serviceItemId: sub.id });
              }
            }
          });
        }
      } else {
        const index = newMappings.findIndex(
          m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(serviceItemId)
        );
        if (index > -1) {
          newMappings.splice(index, 1);
        } else {
          newMappings.push({ categoryId, serviceItemId });
        }
      }
    }

    // Instantly update UI copy (Optimistic Update)
    setSelectedPro({ ...selectedPro, categoryMappings: newMappings });

    // 2. Perform background API operations
    try {
      if (serviceItemId === null) {
        const isCategoryMapped = selectedPro.categoryMappings?.some(
          m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
        );

        if (isCategoryMapped) {
          const existingCatMapping = selectedPro.categoryMappings?.find(
            m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
          );
          if (existingCatMapping?.id) {
            await deleteCategoryMapping(existingCatMapping.id);
          }
          if (category && category.services) {
            for (const sub of category.services) {
              const existingSubMapping = selectedPro.categoryMappings?.find(
                m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(sub.id)
              );
              if (existingSubMapping?.id) {
                await deleteCategoryMapping(existingSubMapping.id);
              }
            }
          }
        } else {
          await addCategoryMapping(selectedPro.id, categoryId, null);
          if (category && category.services) {
            for (const sub of category.services) {
              const alreadyMapped = selectedPro.categoryMappings?.some(
                m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(sub.id)
              );
              if (!alreadyMapped) {
                await addCategoryMapping(selectedPro.id, categoryId, sub.id);
              }
            }
          }
        }
      } else {
        const isCategoryMapped = selectedPro.categoryMappings?.some(
          m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
        );

        if (isCategoryMapped) {
          const existingCatMapping = selectedPro.categoryMappings?.find(
            m => String(m.categoryId) === String(categoryId) && !m.serviceItemId
          );
          if (existingCatMapping?.id) {
            await deleteCategoryMapping(existingCatMapping.id);
          }
          if (category && category.services) {
            for (const sub of category.services) {
              if (String(sub.id) !== String(serviceItemId)) {
                const alreadyMapped = selectedPro.categoryMappings?.some(
                  m => String(m.categoryId) === String(categoryId) && String(m.serviceItemId) === String(sub.id)
                );
                if (!alreadyMapped) {
                  await addCategoryMapping(selectedPro.id, categoryId, sub.id);
                }
              }
            }
          }
        } else {
          const existingMapping = selectedPro.categoryMappings?.find(
            m => String(m.categoryId) === String(categoryId) && 
            String(m.serviceItemId) === String(serviceItemId)
          );

          if (existingMapping) {
            if (existingMapping.id) {
              await deleteCategoryMapping(existingMapping.id);
            }
          } else {
            await addCategoryMapping(selectedPro.id, categoryId, serviceItemId);
          }
        }
      }
      
      // Refetch pro data to ensure mapping IDs are up to date
      const response = await fetch(`${API_BASE_URL}/pros`);
      if (response.ok) {
        const prosData = await response.json();
        setPros(prosData || []);
        const updated = prosData.find(p => p.id === selectedPro.id);
        if (updated) {
          setSelectedPro(updated);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openMappingModal = (pro) => {
    setSelectedPro(pro);
    setMappingModalVisible(true);
  };

  // Format mapping text for displaying inline
  const renderMappedBadges = (mappings) => {
    if (!mappings || mappings.length === 0) {
      return <Text style={styles.noMappingsText}>No category mappings assigned</Text>;
    }

    // Group mappings by category name
    const grouped = {};
    mappings.forEach(m => {
      if (!grouped[m.category]) {
        grouped[m.category] = [];
      }
      if (m.subcategory) {
        grouped[m.category].push(m.subcategory);
      } else {
        grouped[m.category].push('All Services');
      }
    });

    return (
      <View style={styles.badgeContainer}>
        {Object.keys(grouped).map((catName) => (
          <View key={catName} style={styles.mappingBadge}>
            <Text style={styles.mappingBadgeText}>
              📁 {catName}: {grouped[catName].join(', ')}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const getStatusBadge = (pro) => {
    if (pro.status === 'SUSPENDED') return { label: 'Suspended', color: ADMIN_COLORS.danger, bg: 'rgba(239,68,68,0.12)' };
    if (pro.isApproved) return { label: 'Approved', color: '#10B981', bg: 'rgba(16,185,129,0.12)' };
    return { label: 'Pending Approval', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' };
  };

  // ===== RENDER APPROVED PRO ROW =====
  const renderProRow = ({ item }) => {
    const badge = getStatusBadge(item);
    return (
      <View style={styles.proRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name?.charAt(0).toUpperCase() || 'P'}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: SPACING.md }}>
          <View style={styles.nameRow}>
            <Text style={styles.proName}>{item.name}</Text>
            <View style={[styles.badge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
            </View>
          </View>
          <Text style={styles.proSub}>{item.email} • {item.phone}</Text>
          <View style={styles.mappingsInline}>
            {renderMappedBadges(item.categoryMappings)}
          </View>
        </View>

        {/* Action buttons for approved pros */}
        <View style={styles.proActionsCol}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.mapBtnSmall]}
            onPress={() => openMappingModal(item)}
          >
            <Text style={styles.mapBtnTextSmall}>📁 Map</Text>
          </TouchableOpacity>
          {item.status === 'SUSPENDED' ? (
            <TouchableOpacity
              style={[styles.actionBtn, styles.activateBtnSmall]}
              onPress={() => handleActivate(item.id, item.name)}
            >
              <Text style={styles.activateBtnTextSmall}>Activate</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.actionBtn, styles.suspendBtnSmall]}
              onPress={() => handleSuspend(item.id, item.name)}
            >
              <Text style={styles.suspendBtnTextSmall}>Suspend</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtnSmall, { justifyContent: 'center', alignItems: 'center' }]}
            onPress={() => handleSoftDelete(item.id, item.name)}
          >
            <AdminIcon type="trash" size={14} color={ADMIN_COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ===== RENDER PENDING ROW =====
  const renderPendingRow = ({ item }) => {
    return (
      <View style={styles.pendingCard}>
        <View style={styles.pendingHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name?.charAt(0).toUpperCase() || 'P'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: SPACING.md }}>
            <Text style={styles.proName}>{item.name}</Text>
            <Text style={styles.proSub}>{item.email} • {item.phone}</Text>
          </View>
        </View>
        
        <View style={styles.skillsBox}>
          <Text style={styles.skillLabel}>Applied Categories / Subcategories Mappings:</Text>
          {renderMappedBadges(item.categoryMappings)}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => handleApprove(item.id, item.name)}
          >
            <Text style={styles.approveBtnText}>✓ Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => handleReject(item.id, item.name)}
          >
            <Text style={styles.rejectBtnText}>✕ Reject</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
        <Text style={styles.loadingText}>Processing...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Tab Bar */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'all' && styles.tabBtnActive]}
          onPress={() => {
            setTab('all');
            fetchPros('all');
          }}
        >
          <Text style={[styles.tabText, tab === 'all' && styles.tabTextActive]}>
            All Pros ({allProsCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'pending' && styles.tabBtnActive]}
          onPress={() => {
            setTab('pending');
            fetchPros('pending');
          }}
        >
          <Text style={[styles.tabText, tab === 'pending' && styles.tabTextActive]}>
            Approvals ({pendingProsCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search + Filters */}
      <View style={styles.filterRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search providers by name or email..."
          placeholderTextColor={ADMIN_COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredPros}
        keyExtractor={(item) => item.id.toString()}
        renderItem={tab === 'all' ? renderProRow : renderPendingRow}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 32, marginBottom: SPACING.sm }}>{tab === 'all' ? '💼' : '🎉'}</Text>
            <Text style={styles.emptyText}>
              {tab === 'all' ? 'No providers found' : 'No pending approvals'}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* ====== SIMPLE MAPPING MODAL ====== */}
      <Modal
        visible={mappingModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMappingModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Map Categories & Subcategories</Text>
                <Text style={styles.modalSubtitle}>
                  {selectedPro ? `Provider: ${selectedPro.name}` : ''}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setMappingModalVisible(false)}
              >
                <Text style={{ fontSize: 18, color: ADMIN_COLORS.textMuted, fontWeight: '700' }}>✕</Text>
              </TouchableOpacity>
            </View>



            {/* Checkbox Category Map List */}
            <ScrollView style={styles.scrollList}>
              {categories.map((category) => {
                // Check if the entire category itself is mapped (subcategory is null/empty)
                const isCategoryMapped = selectedPro?.categoryMappings?.some(
                  m => String(m.categoryId) === String(category.id) && !m.serviceItemId
                );
                console.log(`[debug-modal] Category ${category.name} isCategoryMapped: ${isCategoryMapped}`);

                return (
                  <View key={category.id || category.slug} style={styles.categorySection}>
                    <TouchableOpacity
                      style={[
                        styles.categoryHeader,
                        isCategoryMapped && styles.categoryHeaderActive
                      ]}
                      onPress={() => toggleMapping(category.id, null)}
                    >
                      <View style={[
                        styles.checkbox,
                        isCategoryMapped && styles.checkboxChecked
                      ]}>
                        {isCategoryMapped && <Text style={styles.checkboxCheckmark}>✓</Text>}
                      </View>
                      <Text style={[
                        styles.categoryTitleText,
                        isCategoryMapped && styles.categoryTitleTextActive
                      ]}>
                        {category.icon || '📁'} {category.name} (Entire Category)
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.subcategoriesContainer}>
                      {category.services && category.services.length > 0 ? (
                        category.services.map((sub) => {
                          const isMapped = isCategoryMapped || selectedPro?.categoryMappings?.some(
                            m => String(m.categoryId) === String(category.id) && String(m.serviceItemId) === String(sub.id)
                          );
                          console.log(`[debug-modal]   Subcategory ${sub.name} isMapped: ${isMapped} (isCategoryMapped: ${isCategoryMapped})`);

                          return (
                            <TouchableOpacity
                              key={sub.id || sub.slug || sub.name}
                              style={[
                                styles.checkboxRow,
                                isMapped && styles.checkboxRowActive
                              ]}
                              onPress={() => toggleMapping(category.id, sub.id)}
                            >
                              <View style={[
                                styles.checkbox,
                                isMapped && styles.checkboxChecked
                              ]}>
                                {isMapped && <Text style={styles.checkboxCheckmark}>✓</Text>}
                              </View>
                              <Text style={[
                                styles.checkboxLabel,
                                isMapped && styles.checkboxLabelActive
                              ]}>
                                {sub.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })
                      ) : (
                        <Text style={styles.noSubcategoriesText}>No services in this category</Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={styles.closeDoneBtn}
              onPress={() => setMappingModalVisible(false)}
            >
              <Text style={styles.closeDoneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================= CUSTOM CONFIRMATION MODAL ================= */}
      {confirmDialog && (
        <Modal
          visible={!!confirmDialog}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setConfirmDialog(null)}
        >
          <View style={styles.confirmOverlay}>
            <View style={styles.confirmContent}>
              <Text style={styles.confirmTitle}>{confirmDialog.title || 'Confirmation'}</Text>
              <Text style={styles.confirmMessage}>{confirmDialog.message}</Text>
              <View style={styles.confirmActions}>
                {confirmDialog.buttons && confirmDialog.buttons.length > 0 ? (
                  confirmDialog.buttons.map((btn, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.confirmBtn,
                        btn.style === 'destructive' ? styles.confirmBtnDestructive :
                        (btn.text === 'Cancel' || btn.style === 'cancel') ? styles.confirmBtnCancel :
                        styles.confirmBtnPrimary
                      ]}
                      onPress={() => {
                        setConfirmDialog(null);
                        if (btn.onPress) btn.onPress();
                      }}
                    >
                      <Text style={[
                        styles.confirmBtnText,
                        (btn.text === 'Cancel' || btn.style === 'cancel') ? styles.confirmBtnTextCancel :
                        styles.confirmBtnTextPrimary
                      ]}>
                        {btn.text}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <TouchableOpacity
                    style={[styles.confirmBtn, styles.confirmBtnPrimary]}
                    onPress={() => setConfirmDialog(null)}
                  >
                    <Text style={[styles.confirmBtnText, styles.confirmBtnTextPrimary]}>OK</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.md,
    padding: 4,
    marginVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.md - 2,
  },
  tabBtnActive: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderColor: ADMIN_COLORS.border,
    borderWidth: 1,
    ...SHADOW.sm,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  tabTextActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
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
  // Approved Pros
  proRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proName: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  proSub: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  mappingsInline: {
    marginTop: 6,
  },
  noMappingsText: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    fontStyle: 'italic',
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  mappingBadge: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderColor: ADMIN_COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  mappingBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: ADMIN_COLORS.textPrimary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  proActionsCol: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginLeft: 8,
  },
  // Small action buttons for pro row
  mapBtnSmall: {
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderColor: 'rgba(99,102,241,0.25)',
    borderWidth: 1,
  },
  mapBtnTextSmall: {
    color: '#6366F1',
    fontSize: 11,
    fontWeight: '700',
  },
  activateBtnSmall: {
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderColor: 'rgba(16,185,129,0.25)',
    borderWidth: 1,
  },
  activateBtnTextSmall: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  suspendBtnSmall: {
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderColor: 'rgba(245,158,11,0.25)',
    borderWidth: 1,
  },
  suspendBtnTextSmall: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteBtnSmall: {
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderColor: 'rgba(239,68,68,0.18)',
    borderWidth: 1,
  },
  deleteBtnTextSmall: {
    fontSize: 11,
  },
  // Pending Card
  pendingCard: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOW.sm,
  },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  skillsBox: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '30',
    marginBottom: SPACING.md,
  },
  skillLabel: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveBtn: {
    backgroundColor: '#10B981',
  },
  approveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  rejectBtn: {
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  rejectBtnText: {
    color: ADMIN_COLORS.danger,
    fontWeight: '700',
    fontSize: 13,
  },
  mapBtn: {
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.3)',
  },
  mapBtnText: {
    color: '#6366F1',
    fontWeight: '700',
    fontSize: 13,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 14,
    color: ADMIN_COLORS.textMuted,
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
  // ===== MODAL STYLES =====
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 500,
    height: '75%',
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
    position: 'relative',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    paddingBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  modalSubtitle: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlayLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  scrollList: {
    flex: 1,
    marginBottom: SPACING.md,
  },
  categorySection: {
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '30',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  categoryHeader: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '30',
  },
  categoryHeaderActive: {
    backgroundColor: 'rgba(99,102,241,0.08)',
  },
  categoryTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  categoryTitleTextActive: {
    color: ADMIN_COLORS.primary,
  },
  subcategoriesContainer: {
    paddingLeft: 12,
    paddingVertical: 6,
    gap: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
  },
  checkboxRowActive: {
    backgroundColor: 'rgba(99,102,241,0.05)',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: ADMIN_COLORS.border,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: ADMIN_COLORS.primary,
    borderColor: ADMIN_COLORS.primary,
  },
  checkboxCheckmark: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
  },
  checkboxLabel: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
  },
  checkboxLabelActive: {
    color: ADMIN_COLORS.primary,
    fontWeight: '700',
  },
  noSubcategoriesText: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    fontStyle: 'italic',
    paddingLeft: 8,
  },
  closeDoneBtn: {
    backgroundColor: ADMIN_COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  closeDoneBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
  },
  confirmContent: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md || 12,
    padding: 24,
    width: 380,
    maxWidth: '90%',
    ...SHADOW.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border || '#e2e8f0',
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary || '#0f172a',
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: ADMIN_COLORS.textSecondary || '#475569',
    lineHeight: 20,
    marginBottom: 24,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.sm || 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  confirmBtnPrimary: {
    backgroundColor: ADMIN_COLORS.primary || '#4f46e5',
  },
  confirmBtnDestructive: {
    backgroundColor: ADMIN_COLORS.danger || '#f43f5e',
  },
  confirmBtnCancel: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  confirmBtnTextPrimary: {
    color: '#ffffff',
  },
  confirmBtnTextCancel: {
    color: '#475569',
  },
});
