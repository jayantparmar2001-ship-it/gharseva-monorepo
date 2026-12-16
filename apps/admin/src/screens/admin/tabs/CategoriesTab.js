import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Switch, Alert as RNAlert, Modal, TextInput, ActivityIndicator, Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp, ADMIN_COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL } from '@gharseva/shared';

const Alert = {
  alert: (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(title ? `${title}: ${message}` : message);
    } else {
      RNAlert.alert(title, message);
    }
  }
};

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

export default function CategoriesTab({ navigation, confirmDeleteCategory, confirmDeleteService }) {
  const { categories = [], fetchCategories } = useApp();
  const [localCategories, setLocalCategories] = useState(categories);
  const [expandedCatId, setExpandedCatId] = useState(null);
  const [uiError, setUiError] = useState(null);

  useEffect(() => {
    if (uiError) {
      const timer = setTimeout(() => {
        setUiError(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [uiError]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const handleError = (event) => {
        setUiError(`JS Crash: ${event.message}`);
      };
      window.addEventListener('error', handleError);
      return () => window.removeEventListener('error', handleError);
    }
  }, []);

  // Loading indicator states for inline toggles
  const [togglingCatId, setTogglingCatId] = useState(null);
  const [togglingSrvId, setTogglingSrvId] = useState(null);

  // Modal States
  const [catModalVisible, setCatModalVisible] = useState(false);
  const [catEditTarget, setCatEditTarget] = useState(null); // null for create, object for edit
  const [catLoading, setCatLoading] = useState(false);

  const [srvModalVisible, setSrvModalVisible] = useState(false);
  const [srvEditTarget, setSrvEditTarget] = useState(null); // null for create, object for edit
  const [srvCategoryId, setSrvCategoryId] = useState(null);
  const [srvLoading, setSrvLoading] = useState(false);

  // Form States - Category
  const [catForm, setCatForm] = useState({
    name: '', slug: '', icon: '📦', color: '#4f46e5',
    colorLight: '#e0e7ff', description: '', pricingType: 'fixed',
    basePrice: '0', unit: 'job', popular: false, active: true
  });

  // Form States - Service
  const [srvForm, setSrvForm] = useState({
    name: '', slug: '', desc: '', price: '0', unit: 'job', active: true
  });

  // Image Upload States
  const [catSelectedImage, setCatSelectedImage] = useState(null);
  const [clearCatImage, setClearCatImage] = useState(false);
  const [srvSelectedImages, setSrvSelectedImages] = useState([]);
  const [srvExistingImages, setSrvExistingImages] = useState([]);
  const [expandedGalleries, setExpandedGalleries] = useState({});

  // Image Picking Helpers
  const handlePickCatImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Gallery access is required to select photos.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const localUri = result.assets[0].uri;
        const filename = localUri.split('/').pop() || 'category.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        setCatSelectedImage({
          uri: localUri,
          name: filename,
          type,
        });
        setClearCatImage(false);
      }
    } catch (error) {
      console.error("Image picker error:", error);
    }
  };

  const handlePickSrvImages = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Gallery access is required to select photos.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const picked = result.assets.map(asset => {
          const localUri = asset.uri;
          const filename = localUri.split('/').pop() || 'service.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          return {
            uri: localUri,
            name: filename,
            type
          };
        });
        setSrvSelectedImages([...srvSelectedImages, ...picked]);
      }
    } catch (error) {
      console.error("Image picker error:", error);
    }
  };

  const getUploadableFile = async (selectedFile) => {
    if (!selectedFile) return null;
    if (Platform.OS === 'web') {
      try {
        const res = await fetch(selectedFile.uri);
        const blob = await res.blob();
        return new File([blob], selectedFile.name || 'upload.png', { type: selectedFile.type || 'image/png' });
      } catch (e) {
        console.error('Failed to convert URI to File on Web:', e);
        return null;
      }
    }
    return selectedFile;
  };

  // Sync localCategories copy with global context categories when loaded
  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  useEffect(() => {
    fetchCategories(true);
  }, []);

  const toggleExpand = (catId) => {
    setExpandedCatId(expandedCatId === catId ? null : catId);
  };

  const handleOpenCatModal = (cat = null) => {
    setUiError(null);
    setCatSelectedImage(null);
    setClearCatImage(false);
    if (cat) {
      const hasServices = cat.services && cat.services.length > 0;
      setCatEditTarget(cat);
      setCatForm({
        name: cat.name || '',
        slug: cat.slug || '',
        icon: cat.icon || '📦',
        color: cat.color || '#4f46e5',
        colorLight: cat.colorLight || '#e0e7ff',
        description: cat.description || '',
        pricingType: cat.pricingType || 'fixed',
        basePrice: cat.basePrice ? String(cat.basePrice) : '0',
        unit: cat.unit || 'job',
        popular: cat.popular || false,
        active: hasServices ? (cat.active ?? true) : false
      });
    } else {
      setCatEditTarget(null);
      setCatForm({
        name: '', slug: '', icon: '📦', color: '#4f46e5',
        colorLight: '#e0e7ff', description: '', pricingType: 'fixed',
        basePrice: '0', unit: 'job', popular: false, active: false
      });
    }
    setCatModalVisible(true);
  };

  const handleOpenSrvModal = (srv = null, catId = null) => {
    setUiError(null);
    setSrvSelectedImages([]);
    if (srv) {
      setSrvEditTarget(srv);
      setSrvCategoryId(catId);
      setSrvExistingImages(srv.images || []);
      setSrvForm({
        name: srv.name || '',
        slug: srv.slug || '',
        desc: srv.desc || '',
        price: srv.price ? String(srv.price) : '0',
        unit: srv.unit || 'job',
        active: srv.active ?? true
      });
    } else {
      setSrvEditTarget(null);
      setSrvCategoryId(catId);
      setSrvExistingImages([]);
      setSrvForm({
        name: '', slug: '', desc: '', price: '0', unit: 'job', active: true
      });
    }
    setSrvModalVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!catForm.name || !catForm.slug) {
      Alert.alert('Error', 'Name and Slug are required');
      return;
    }

    setCatLoading(true);
    try {
      const data = new FormData();
      data.append('name', catForm.name);
      data.append('slug', catForm.slug);
      data.append('icon', catForm.icon);
      data.append('color', catForm.color);
      data.append('colorLight', catForm.colorLight);
      data.append('description', catForm.description);
      data.append('pricingType', catForm.pricingType);
      data.append('basePrice', String(parseInt(catForm.basePrice) || 0));
      data.append('unit', catForm.unit);
      data.append('popular', String(catForm.popular));
      data.append('active', String(catForm.active));
      data.append('eta', '30 min');

      if (catSelectedImage) {
        const uploadFile = await getUploadableFile(catSelectedImage);
        data.append('image', uploadFile);
      }
      data.append('clearImage', String(clearCatImage));

      const isEdit = !!catEditTarget;
      const url = isEdit
        ? `${API_BASE_URL}/categories/${catEditTarget.id}`
        : `${API_BASE_URL}/categories`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: data
      });

      if (!response.ok) {
        let errorMsg = isEdit ? 'Failed to update category' : 'Failed to create category';
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errorMsg = errData.message;
          }
        } catch (jsonErr) {}
        throw new Error(errorMsg);
      }
      
      await fetchCategories(true);
      setCatModalVisible(false);
    } catch (e) {
      setUiError(e.message);
    } finally {
      setCatLoading(false);
    }
  };

  const handleSaveService = async () => {
    if (!srvForm.name || !srvForm.slug) {
      Alert.alert('Error', 'Name and Slug are required');
      return;
    }

    setSrvLoading(true);
    try {
      const data = new FormData();
      data.append('name', srvForm.name);
      data.append('slug', srvForm.slug);
      data.append('desc', srvForm.desc);
      data.append('price', String(parseInt(srvForm.price) || 0));
      data.append('unit', srvForm.unit);
      data.append('active', String(srvForm.active));

      // Append existing images that the user wants to keep
      srvExistingImages.forEach(imgUrl => {
        data.append('existingImages', imgUrl);
      });

      // Append new image files to upload
      for (const imgFile of srvSelectedImages) {
        const uploadFile = await getUploadableFile(imgFile);
        data.append('images', uploadFile);
      }

      const isEdit = !!srvEditTarget;
      const url = isEdit
        ? `${API_BASE_URL}/services/${srvEditTarget.id}`
        : `${API_BASE_URL}/services/category/${srvCategoryId}`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: data
      });

      if (!response.ok) {
        let errorMsg = isEdit ? 'Failed to update service' : 'Failed to create service';
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errorMsg = errData.message;
          }
        } catch (jsonErr) {}
        throw new Error(errorMsg);
      }

      await fetchCategories(true);
      setSrvModalVisible(false);
    } catch (e) {
      setUiError(e.message);
    } finally {
      setSrvLoading(false);
    }
  };

  const handleToggleCategoryActive = async (cat) => {
    const nextActive = !cat.active;
    if (nextActive && (!cat.services || cat.services.length === 0)) {
      setUiError('Activation Denied: A category must have at least 1 service item before it can be activated.');
      return;
    }
    
    // Set loading indicator
    setTogglingCatId(cat.id);

    // 1. Optimistic Update (Instantly update local UI copy)
    const updatedCategories = localCategories.map((c) => {
      if (c.id === cat.id) {
        return { ...c, active: nextActive };
      }
      return c;
    });
    setLocalCategories(updatedCategories);

    // 2. Perform API call in background
    try {
      const data = new FormData();
      data.append('name', cat.name);
      data.append('slug', cat.slug);
      data.append('icon', cat.icon || '');
      data.append('color', cat.color || '');
      data.append('colorLight', cat.colorLight || '');
      data.append('description', cat.description || '');
      data.append('pricingType', cat.pricingType || '');
      data.append('basePrice', String(cat.basePrice || 0));
      data.append('unit', cat.unit || 'job');
      data.append('popular', String(cat.popular));
      data.append('active', String(nextActive));

      const response = await fetch(`${API_BASE_URL}/categories/${cat.id}`, {
        method: 'PUT',
        body: data,
      });

      if (!response.ok) {
        let errorMsg = 'Failed to update active state';
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errorMsg = errData.message;
          }
        } catch (jsonErr) {}
        throw new Error(errorMsg);
      }
      await fetchCategories(true);
    } catch (e) {
      console.error("Caught error in handleToggleCategoryActive:", e);
      // Revert if error
      setLocalCategories(categories);
      setUiError(e.message);
    } finally {
      setTogglingCatId(null);
    }
  };

  const handleToggleServiceActive = async (srv) => {
    const nextActive = !srv.active;

    // Set loading indicator
    setTogglingSrvId(srv.id);

    // 1. Optimistic Update (Instantly update local UI copy)
    const updatedCategories = localCategories.map((c) => {
      if (c.services) {
        const updatedServices = c.services.map((s) => {
          if (s.id === srv.id) {
            return { ...s, active: nextActive };
          }
          return s;
        });
        return { ...c, services: updatedServices };
      }
      return c;
    });
    setLocalCategories(updatedCategories);

    // 2. Perform API call in background
    try {
      const data = new FormData();
      data.append('name', srv.name);
      data.append('slug', srv.slug || '');
      data.append('desc', srv.desc || '');
      data.append('price', String(srv.price || 0));
      data.append('unit', srv.unit || 'job');
      data.append('active', String(nextActive));
      data.append('existingImages', JSON.stringify(srv.images || []));

      const response = await fetch(`${API_BASE_URL}/services/${srv.id}`, {
        method: 'PUT',
        body: data,
      });

      if (!response.ok) {
        let errorMsg = 'Failed to update active state';
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errorMsg = errData.message;
          }
        } catch (jsonErr) {}
        throw new Error(errorMsg);
      }
      await fetchCategories(true);
    } catch (e) {
      // Revert if error
      setLocalCategories(categories);
      setUiError(e.message);
    } finally {
      setTogglingSrvId(null);
    }
  };

  return (
    <View style={{ flex: 1, position: 'relative' }}>
      {uiError && (
        <View style={styles.errorFloatingBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: 16, marginRight: 8 }}>⚠️</Text>
            <Text style={styles.errorBannerText}>{uiError}</Text>
          </View>
          <TouchableOpacity onPress={() => setUiError(null)} style={styles.errorCloseBtn}>
            <Text style={styles.errorCloseText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Categories Header */}
        <View style={styles.tabHeader}>
          <View>
            <Text style={styles.tabTitle}>Categories & Subcategories</Text>
            <Text style={styles.tabSubTitle}>{localCategories.length} main categories</Text>
          </View>
          <TouchableOpacity
            style={styles.addCatBtn}
            onPress={() => handleOpenCatModal()}
          >
            <Text style={styles.addCatBtnText}>+ Add Category</Text>
          </TouchableOpacity>
        </View>

      {localCategories.map((cat) => {
        const isExpanded = expandedCatId === cat.id;
        const subCount = cat.services?.length || 0;

        return (
          <View key={cat.id} style={styles.card}>
            {/* Category Row */}
            <View style={styles.catHeader}>
              <TouchableOpacity onPress={() => toggleExpand(cat.id)} style={styles.catMainInfo}>
                <View style={[styles.iconBox, { backgroundColor: cat.colorLight || '#FFF' }]}>
                  {cat.imageUrl ? (
                    <Image source={{ uri: cat.imageUrl }} style={styles.catImg} />
                  ) : (
                    <Text style={{ fontSize: 20 }}>{cat.icon || '📁'}</Text>
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catSub}>{subCount} services</Text>
                </View>
              </TouchableOpacity>

              {/* Status Button with Spinner */}
              <View style={styles.switchCol}>
                <TouchableOpacity
                  style={[
                    styles.statusPill,
                    { backgroundColor: cat.active !== false ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)' },
                    (!cat.services || cat.services.length === 0) && { opacity: 0.5 }
                  ]}
                  onPress={() => {
                    if (!cat.active && (!cat.services || cat.services.length === 0)) {
                      Alert.alert('Activation Denied', 'A category must have at least 1 service item before it can be activated.');
                      return;
                    }
                    handleToggleCategoryActive(cat);
                  }}
                  disabled={togglingCatId === cat.id}
                >
                  {togglingCatId === cat.id ? (
                    <ActivityIndicator size="small" color={cat.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger} style={{ transform: [{ scale: 0.8 }] }} />
                  ) : (
                    <Text style={[styles.statusPillText, { color: cat.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger }]}>
                      {cat.active !== false ? 'Active' : 'Inactive'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Edit/Delete Actions */}
              <View style={styles.catActions}>
                <TouchableOpacity
                  style={[styles.actionIconBtn, { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' }]}
                  onPress={() => handleOpenSrvModal(null, cat.id)}
                >
                  <AdminIcon type="add" size={18} color="rgb(16, 185, 129)" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => handleOpenCatModal(cat)}
                >
                  <AdminIcon type="pencil" size={16} color={ADMIN_COLORS.textPrimary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => confirmDeleteCategory(cat)}
                >
                  <AdminIcon type="trash" size={16} color={ADMIN_COLORS.danger} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Expandable Services list */}
            {isExpanded && (
              <View style={styles.serviceSection}>
                <View style={styles.serviceSectionHeader}>
                  <Text style={styles.serviceSectionTitle}>SERVICES AVAILABLE</Text>
                  <TouchableOpacity
                    style={styles.addSubBtn}
                    onPress={() => handleOpenSrvModal(null, cat.id)}
                  >
                    <Text style={styles.addSubText}>+ Add Service</Text>
                  </TouchableOpacity>
                </View>

                {subCount === 0 ? (
                  <Text style={styles.emptyText}>No services added to this category yet.</Text>
                ) : (
                  cat.services.map((srv) => (
                    <View key={srv.id} style={styles.serviceRow}>
                      <View style={styles.serviceMain}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.serviceName}>{srv.name}</Text>
                          <Text style={styles.serviceDesc} numberOfLines={1}>{srv.desc || 'No description'}</Text>
                          <Text style={styles.servicePrice}>₹{srv.price} / {srv.unit}</Text>
                          
                          {/* Row of images below the price */}
                          {srv.images && srv.images.length > 0 && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                              {(expandedGalleries[srv.id] ? srv.images : srv.images.slice(0, 3)).map((imgUrl, idx) => (
                                <Image
                                  key={idx}
                                  source={{ uri: imgUrl }}
                                  style={{ width: 40, height: 40, borderRadius: 6, backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#e5e7eb' }}
                                />
                              ))}
                              {!expandedGalleries[srv.id] && srv.images.length > 3 && (
                                <TouchableOpacity
                                  style={{
                                    width: 40, height: 40, borderRadius: 6,
                                    backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center'
                                  }}
                                  onPress={() => setExpandedGalleries({ ...expandedGalleries, [srv.id]: true })}
                                >
                                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>+{srv.images.length - 3}</Text>
                                </TouchableOpacity>
                              )}
                            </View>
                          )}
                        </View>
                      </View>

                      {/* Status Button with Spinner */}
                      <View style={[styles.switchCol, { marginRight: 8 }]}>
                        <TouchableOpacity
                          style={[
                            styles.statusPillSmall,
                            { backgroundColor: srv.active !== false ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)' }
                          ]}
                          onPress={() => handleToggleServiceActive(srv)}
                          disabled={togglingSrvId === srv.id}
                        >
                          {togglingSrvId === srv.id ? (
                            <ActivityIndicator size="small" color={srv.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger} style={{ transform: [{ scale: 0.7 }] }} />
                          ) : (
                            <Text style={[styles.statusPillTextSmall, { color: srv.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger }]}>
                              {srv.active !== false ? 'Active' : 'Inactive'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>

                      {/* Service Actions */}
                      <View style={styles.serviceActions}>
                        <TouchableOpacity
                          style={styles.actionIconBtnSmall}
                          onPress={() => handleOpenSrvModal(srv, cat.id)}
                        >
                          <AdminIcon type="pencil" size={13} color={ADMIN_COLORS.textPrimary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionIconBtnSmall}
                          onPress={() => confirmDeleteService(srv)}
                        >
                          <AdminIcon type="trash" size={13} color={ADMIN_COLORS.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        );
      })}

      {/* ================= CATEGORY CREATE/EDIT MODAL CARD ================= */}
      <Modal
        visible={catModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setCatModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{catEditTarget ? 'Edit Category' : 'Add Category'}</Text>
              <TouchableOpacity onPress={() => { setCatModalVisible(false); setUiError(null); }}>
                <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            {uiError && (
              <View style={[styles.errorBanner, { marginHorizontal: 20, marginTop: 10, marginBottom: 0 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                  <Text style={{ fontSize: 14, marginRight: 6 }}>⚠️</Text>
                  <Text style={styles.errorBannerText}>{uiError}</Text>
                </View>
                <TouchableOpacity onPress={() => setUiError(null)} style={styles.errorCloseBtn}>
                  <Text style={styles.errorCloseText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}

            <ScrollView style={{ flex: 1, padding: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Category Name</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.name}
                  onChangeText={(t) => setCatForm({ ...catForm, name: t })}
                  placeholder="e.g. Plumbing"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Slug (Unique ID)</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.slug}
                  onChangeText={(t) => setCatForm({ ...catForm, slug: t })}
                  placeholder="e.g. plumbing"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Emoji Icon</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.icon}
                    onChangeText={(t) => setCatForm({ ...catForm, icon: t })}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 2, marginLeft: 12 }]}>
                  <Text style={styles.label}>Brand Color (HEX)</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.color}
                    onChangeText={(t) => setCatForm({ ...catForm, color: t })}
                    placeholder="#4f46e5"
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.description}
                  onChangeText={(t) => setCatForm({ ...catForm, description: t })}
                  placeholder="Describe category scope..."
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>



              <View style={styles.switchRow}>
                <Text style={styles.label}>Is Popular?</Text>
                <Switch
                  value={catForm.popular}
                  onValueChange={(v) => setCatForm({ ...catForm, popular: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              <View style={[styles.switchRow, !catEditTarget?.services?.length && { opacity: 0.6 }]}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.label}>Is Active?</Text>
                  {!catEditTarget?.services?.length && (
                    <Text style={{ fontSize: 10, color: ADMIN_COLORS.textMuted, marginTop: 2 }}>
                      Requires at least 1 service to be active
                    </Text>
                  )}
                </View>
                <Switch
                  value={catEditTarget?.services?.length ? catForm.active : false}
                  disabled={!catEditTarget?.services?.length}
                  onValueChange={(v) => setCatForm({ ...catForm, active: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              {/* Category Image Upload Section */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Category Image</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                  {(catSelectedImage || (!clearCatImage && catEditTarget?.imageUrl)) ? (
                    <View style={{ position: 'relative' }}>
                      <TouchableOpacity onPress={handlePickCatImage} activeOpacity={0.8}>
                        <Image
                          source={{ uri: catSelectedImage ? catSelectedImage.uri : catEditTarget.imageUrl }}
                          style={{ width: 80, height: 80, borderRadius: 8, backgroundColor: '#f3f4f6' }}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          backgroundColor: '#ef4444', width: 22, height: 22,
                          borderRadius: 11, justifyContent: 'center', alignItems: 'center'
                        }}
                        onPress={() => {
                          setCatSelectedImage(null);
                          setClearCatImage(true);
                        }}
                      >
                        <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={{
                        width: 80, height: 80, borderRadius: 8,
                        borderWidth: 1, borderStyle: 'dashed', borderColor: ADMIN_COLORS.border,
                        justifyContent: 'center', alignItems: 'center', backgroundColor: '#fcfcfd'
                      }}
                      onPress={handlePickCatImage}
                    >
                      <Text style={{ fontSize: 24, color: ADMIN_COLORS.textSecondary }}>📷</Text>
                      <Text style={{ fontSize: 10, color: ADMIN_COLORS.textMuted, marginTop: 4 }}>Upload</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveCategory} disabled={catLoading}>
                {catLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Category</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ================= SERVICE CREATE/EDIT MODAL CARD ================= */}
      <Modal
        visible={srvModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSrvModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{srvEditTarget ? 'Edit Service' : 'Add Service'}</Text>
              <TouchableOpacity onPress={() => { setSrvModalVisible(false); setUiError(null); }}>
                <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            {uiError && (
              <View style={[styles.errorBanner, { marginHorizontal: 20, marginTop: 10, marginBottom: 0 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                  <Text style={{ fontSize: 14, marginRight: 6 }}>⚠️</Text>
                  <Text style={styles.errorBannerText}>{uiError}</Text>
                </View>
                <TouchableOpacity onPress={() => setUiError(null)} style={styles.errorCloseBtn}>
                  <Text style={styles.errorCloseText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}

            <ScrollView style={{ flex: 1, padding: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Service Name</Text>
                <TextInput
                  style={styles.input}
                  value={srvForm.name}
                  onChangeText={(t) => setSrvForm({ ...srvForm, name: t })}
                  placeholder="e.g. Deep Cleaning"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Slug (Unique ID)</Text>
                <TextInput
                  style={styles.input}
                  value={srvForm.slug}
                  onChangeText={(t) => setSrvForm({ ...srvForm, slug: t })}
                  placeholder="e.g. deep-cleaning"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, { height: 60, textAlignVertical: 'top' }]}
                  value={srvForm.desc}
                  onChangeText={(t) => setSrvForm({ ...srvForm, desc: t })}
                  placeholder="Describe service features..."
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  multiline
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1.2 }]}>
                  <Text style={styles.label}>Price (₹)</Text>
                  <TextInput
                    style={styles.input}
                    value={srvForm.price}
                    onChangeText={(t) => setSrvForm({ ...srvForm, price: t })}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
                  <Text style={styles.label}>Unit</Text>
                  <TextInput
                    style={styles.input}
                    value={srvForm.unit}
                    onChangeText={(t) => setSrvForm({ ...srvForm, unit: t })}
                    placeholder="job or hr"
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Is Active?</Text>
                <Switch
                  value={srvForm.active}
                  onValueChange={(v) => setSrvForm({ ...srvForm, active: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              {/* Service Images Section */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Service Images (Multiple)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}>
                  {/* Existing Images */}
                  {srvExistingImages.map((imgUrl, index) => (
                    <View key={`exist-${index}`} style={{ position: 'relative', marginRight: 6 }}>
                      <Image source={{ uri: imgUrl }} style={{ width: 70, height: 70, borderRadius: 8, backgroundColor: '#f3f4f6' }} />
                      <TouchableOpacity
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          backgroundColor: '#ef4444', width: 20, height: 20,
                          borderRadius: 10, justifyContent: 'center', alignItems: 'center'
                        }}
                        onPress={() => setSrvExistingImages(srvExistingImages.filter((_, i) => i !== index))}
                      >
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}

                  {/* Newly Picked Images */}
                  {srvSelectedImages.map((imgFile, index) => (
                    <View key={`new-${index}`} style={{ position: 'relative', marginRight: 6 }}>
                      <Image source={{ uri: imgFile.uri }} style={{ width: 70, height: 70, borderRadius: 8, backgroundColor: '#f3f4f6' }} />
                      <TouchableOpacity
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          backgroundColor: '#ef4444', width: 20, height: 20,
                          borderRadius: 10, justifyContent: 'center', alignItems: 'center'
                        }}
                        onPress={() => setSrvSelectedImages(srvSelectedImages.filter((_, i) => i !== index))}
                      >
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}

                  {/* Add Image Button */}
                  <TouchableOpacity
                    style={{
                      width: 70, height: 70, borderRadius: 8,
                      borderWidth: 1, borderStyle: 'dashed', borderColor: ADMIN_COLORS.border,
                      justifyContent: 'center', alignItems: 'center', backgroundColor: '#fcfcfd'
                    }}
                    onPress={handlePickSrvImages}
                  >
                    <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>➕</Text>
                    <Text style={{ fontSize: 9, color: ADMIN_COLORS.textMuted, marginTop: 2 }}>Add Photo</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveService} disabled={srvLoading}>
                {srvLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Service</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  container: {
    paddingVertical: SPACING.sm,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgCard,
    padding: 16,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  tabTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  tabSubTitle: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  addCatBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.primary,
  },
  addCatBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  card: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  catMainInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  catImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  catSub: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  switchCol: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.sm,
  },
  switchLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  catActions: {
    flexDirection: 'row',
    gap: 4,
    marginLeft: SPACING.sm,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  serviceSection: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border,
  },
  serviceSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  serviceSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: ADMIN_COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  addSubBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  addSubText: {
    fontSize: 11,
    fontWeight: '700',
    color: ADMIN_COLORS.primary,
  },
  emptyText: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgCard,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '50',
  },
  serviceMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceThumbBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '30',
  },
  serviceThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  serviceName: {
    fontSize: 13,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  serviceDesc: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 1,
  },
  servicePrice: {
    fontSize: 12,
    fontWeight: '800',
    color: ADMIN_COLORS.textSecondary,
    marginTop: 3,
  },
  serviceActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionIconBtnSmall: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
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
    paddingHorizontal: 20,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  formGroup: {
    marginBottom: SPACING.md,
  },
  formRow: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  saveBtn: {
    backgroundColor: ADMIN_COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  // Inline Status Pills
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
    height: 28,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusPillSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
    height: 22,
  },
  statusPillTextSmall: {
    fontSize: 10,
    fontWeight: '800',
  },
  errorFloatingBanner: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 340,
    maxWidth: '90%',
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fef2f2',
    borderWidth: 1.5,
    borderColor: '#ef4444',
    borderRadius: RADIUS.md || 8,
    padding: 12,
    ...SHADOW.md,
  },
  errorBannerText: {
    color: '#991b1b',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  errorCloseBtn: {
    padding: 4,
  },
  errorCloseText: {
    color: '#991b1b',
    fontSize: 14,
    fontWeight: '800',
  },
});
