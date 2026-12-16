import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Platform, Modal
} from 'react-native';
import { useApp, COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function SavedAddressesScreen({ navigation }) {
  const { addresses, addOrUpdateAddress, deleteAddress } = useApp();
  
  // If isEditing is true, we display the form
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  
  // The address details being edited or added
  const [editForm, setEditForm] = useState({
    id: null,
    houseNo: '',
    building: '',
    landmark: '',
    label: 'home', // home, work, other
    receiverName: '',
    receiverPhone: '',
  });

  const [errors, setErrors] = useState({});

  const startAddAddress = () => {
    setEditForm({
      id: null,
      houseNo: '',
      building: '',
      landmark: '',
      label: 'home',
      receiverName: '',
      receiverPhone: '',
    });
    setErrors({});
    setIsEditing(true);
  };

  const startEditAddress = (addr) => {
    setEditForm({
      id: addr.id,
      houseNo: addr.houseNo,
      building: addr.building,
      landmark: addr.landmark || '',
      label: addr.label || 'home',
      receiverName: addr.receiverName || '',
      receiverPhone: (addr.receiverPhone || '').replace(/^\+91\s*/, ''),
    });
    setErrors({});
    setIsEditing(true);
  };

  const handleDelete = (addrId) => {
    setDeleteTargetId(addrId);
    setDeleteConfirmVisible(true);
  };

  const handleSave = async () => {
    // Validate inputs
    const tempErrors = {};
    if (!editForm.houseNo.trim()) tempErrors.houseNo = 'Required';
    if (!editForm.building.trim()) tempErrors.building = 'Required';
    if (!editForm.receiverName.trim()) tempErrors.receiverName = 'Required';
    
    // Clean phone number (check if it's 10 digits)
    const cleanedPhone = editForm.receiverPhone.trim();
    if (!cleanedPhone) {
      tempErrors.receiverPhone = 'Required';
    } else if (cleanedPhone.length !== 10 || isNaN(cleanedPhone)) {
      tempErrors.receiverPhone = 'Invalid 10-digit number';
    }

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    // Append +91 prefix automatically to phone for backend database
    const finalPhone = `+91 ${cleanedPhone}`;

    const addressToSave = {
      ...editForm,
      receiverPhone: finalPhone,
    };

    const res = await addOrUpdateAddress(addressToSave);
    if (res.success) {
      setIsEditing(false);
    } else {
      Alert.alert("Error", res.error || "Failed to save address");
    }
  };

  const getLabelIcon = (label) => {
    switch (label) {
      case 'home': return '🏠';
      case 'work': return '💼';
      default: return '📍';
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={isEditing ? () => setIsEditing(false) : () => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? (editForm.id ? 'Edit Address' : 'Add address') : 'Saved Addresses'}</Text>
        <View style={{ width: 40 }} />
      </View>

      {!isEditing ? (
        <ScrollView contentContainerStyle={styles.container}>
          {/* Add New Address Button */}
          <TouchableOpacity style={styles.addBtn} onPress={startAddAddress}>
            <Text style={styles.addBtnText}>+ Add New Address</Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Saved Addresses</Text>

          {addresses.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📍</Text>
              <Text style={styles.emptyText}>No saved addresses found.</Text>
            </View>
          ) : (
            addresses.map(addr => (
              <View key={addr.id} style={styles.addressCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.labelBadge}>
                    <Text style={styles.labelIcon}>{getLabelIcon(addr.label)}</Text>
                    <Text style={styles.labelText}>{addr.label.toUpperCase()}</Text>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.actionLink} onPress={() => startEditAddress(addr)}>
                      <Text style={styles.actionTextEdit}>✏️ Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionLink} onPress={() => handleDelete(addr.id)}>
                      <Text style={styles.actionTextDelete}>🗑️ Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                
                <Text style={styles.addressText} numberOfLines={2}>
                  {addr.houseNo}, {addr.building}
                  {addr.landmark ? `, Landmark: ${addr.landmark}` : ''}
                </Text>

                <View style={styles.receiverInfo}>
                  <Text style={styles.receiverText}>👤 {addr.receiverName}  |  📱 {addr.receiverPhone}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Add address</Text>

            {/* House No & Floor */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>House no. & floor</Text>
              <TextInput
                style={[styles.input, errors.houseNo && styles.inputError]}
                value={editForm.houseNo}
                onChangeText={t => setEditForm(prev => ({ ...prev, houseNo: t }))}
                placeholder="e.g. Flat 401, 4th Floor"
              />
              {errors.houseNo && <Text style={styles.errorText}>{errors.houseNo}</Text>}
            </View>

            {/* Building & Block no */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Building & block no</Text>
              <TextInput
                style={[styles.input, errors.building && styles.inputError]}
                value={editForm.building}
                onChangeText={t => setEditForm(prev => ({ ...prev, building: t }))}
                placeholder="e.g. Block A, GharSeva Apartment"
              />
              {errors.building && <Text style={styles.errorText}>{errors.building}</Text>}
            </View>

            {/* Landmark and Area name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Landmark and Area name(optional)</Text>
              <TextInput
                style={styles.input}
                value={editForm.landmark}
                onChangeText={t => setEditForm(prev => ({ ...prev, landmark: t }))}
                placeholder="e.g. Near Central Park"
              />
            </View>

            {/* Label Selector */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Add address label</Text>
              <View style={styles.labelPills}>
                {['home', 'work', 'other'].map(label => (
                  <TouchableOpacity
                    key={label}
                    style={[
                      styles.pill,
                      editForm.label === label && styles.pillSelected
                    ]}
                    onPress={() => setEditForm(prev => ({ ...prev, label }))}
                  >
                    <Text style={[styles.pillText, editForm.label === label && styles.pillTextSelected]}>
                      {getLabelIcon(label)} {label.charAt(0).toUpperCase() + label.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Text style={styles.formDividerTitle}>Receiver details</Text>

            {/* Receiver Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Receiver name</Text>
              <TextInput
                style={[styles.input, errors.receiverName && styles.inputError]}
                value={editForm.receiverName}
                onChangeText={t => setEditForm(prev => ({ ...prev, receiverName: t }))}
                placeholder="e.g. Ramesh Kumar"
              />
              {errors.receiverName && <Text style={styles.errorText}>{errors.receiverName}</Text>}
            </View>

            {/* Receiver Phone */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Receiver phone number</Text>
              <View style={styles.phoneInputContainer}>
                <View style={styles.prefixContainer}>
                  <Text style={styles.prefixText}>+91</Text>
                </View>
                <TextInput
                  style={[
                    styles.phoneInput,
                    errors.receiverPhone && styles.phoneInputError
                  ]}
                  value={editForm.receiverPhone}
                  onChangeText={t => setEditForm(prev => ({ ...prev, receiverPhone: t }))}
                  placeholder="Enter 10-digit number"
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
              {errors.receiverPhone && <Text style={styles.errorText}>{errors.receiverPhone}</Text>}
            </View>

            {/* Submit Button */}
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Address</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
      {/* Delete confirmation modal */}
      <Modal
        visible={deleteConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmEmoji}>⚠️</Text>
            <Text style={styles.confirmTitle}>Are you sure?</Text>
            <Text style={styles.confirmMsg}>
              This will delete this address from your saved list. This action cannot be undone.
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
                  setDeleteConfirmVisible(false);
                  if (deleteTargetId) {
                    const res = await deleteAddress(deleteTargetId);
                    if (!res.success) {
                      Alert.alert("Error", "Could not delete address");
                    }
                  }
                }}
              >
                <Text style={styles.confirmBtnTextDelete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, backgroundColor: COLORS.bg, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backIcon: { fontSize: 24, color: COLORS.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  container: { padding: SPACING.md },
  
  // List Styles
  addBtn: {
    backgroundColor: COLORS.primaryLight, borderWidth: 1, borderColor: COLORS.primary + '40',
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', marginBottom: SPACING.lg,
  },
  addBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.md, textTransform: 'uppercase', letterSpacing: 0.5 },
  
  addressCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  labelBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.bgSoft, paddingVertical: 4, paddingHorizontal: 8, borderRadius: RADIUS.sm },
  labelIcon: { fontSize: 12 },
  labelText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  
  cardActions: { flexDirection: 'row', gap: 12 },
  actionLink: { paddingVertical: 4 },
  actionTextEdit: { fontSize: 13, color: '#339AF0', fontWeight: '600' },
  actionTextDelete: { fontSize: 13, color: COLORS.danger, fontWeight: '600' },
  
  addressText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 22, marginBottom: 8 },
  receiverInfo: { borderTopWidth: 1, borderTopColor: COLORS.borderLight, paddingTop: 8, marginTop: 4 },
  receiverText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyIcon: { fontSize: 40, marginBottom: 12, opacity: 0.5 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },

  // Form Styles
  formCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.lg, padding: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
  },
  formTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.lg },
  formDividerTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginTop: SPACING.lg, marginBottom: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.md },
  formGroup: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 15, color: COLORS.textPrimary },
  inputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 11, fontWeight: '600', marginTop: 4 },

  labelPills: { flexDirection: 'row', gap: 10, marginTop: 4 },
  pill: { flex: 1, backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingVertical: 10, alignItems: 'center' },
  pillSelected: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  pillTextSelected: { color: COLORS.primary },

  phoneInputContainer: { flexDirection: 'row', backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, overflow: 'hidden' },
  prefixContainer: { paddingHorizontal: 16, backgroundColor: COLORS.borderLight, justifyContent: 'center', borderRightWidth: 1, borderRightColor: COLORS.border },
  prefixText: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary },
  phoneInput: { flex: 1, padding: SPACING.md, fontSize: 15, color: COLORS.textPrimary },
  phoneInputError: { borderColor: COLORS.danger },
  
  saveBtn: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', marginTop: SPACING.lg },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { padding: SPACING.md, alignItems: 'center', marginTop: SPACING.xs },
  cancelBtnText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600' },
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  confirmBox: {
    width: '90%', maxWidth: 340,
    backgroundColor: '#fff', borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 15, elevation: 10,
  },
  confirmEmoji: { fontSize: 32, marginBottom: SPACING.sm },
  confirmTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  confirmMsg: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  confirmActions: { flexDirection: 'row', gap: 12, width: '100%' },
  confirmBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  confirmBtnCancel: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border },
  confirmBtnDelete: { backgroundColor: '#fa5252' },
  confirmBtnTextCancel: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 14 },
  confirmBtnTextDelete: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
