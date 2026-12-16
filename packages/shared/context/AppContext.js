import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/env';
import webSocketService from '../services/WebSocketService';

const AppContext = createContext(null);

function mapBookingsWithCategories(data, cats = []) {
  if (!Array.isArray(data)) return [];
  return data.map((b) => {
    const category = cats.find((c) => c.id == b.categoryId);
    const service = category?.services?.find((s) => s.id == b.serviceId);
    return {
      ...b,
      status: b.status ? String(b.status).toLowerCase() : 'unknown',
      categoryIcon: category?.icon || '🔧',
      categoryColor: category?.color || '#339AF0',
      serviceName: service?.name || b.serviceName || b.categoryId,
    };
  });
}

export function AppProvider({ children, appRole = 'user' }) {
  const [currentUser, setCurrentUser] = useState(null);
  const currentUserRef = useRef(null);
  const [bookings, setBookings] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);
  const [categories, setCategories] = useState([]);
  const categoriesRef = useRef([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [offers, setOffers] = useState([]);

  const updateCurrentUserState = (userOrUpdater) => {
    setCurrentUser((prev) => {
      const next = typeof userOrUpdater === 'function' ? userOrUpdater(prev) : userOrUpdater;
      currentUserRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    if (appRole === 'user' && currentUser?.id && currentUser.isAvailable === undefined) {
      loadAddresses(currentUser.id);
    } else if (!currentUser) {
      setAddresses([]);
    }
  }, [currentUser?.id, appRole]);

  const loadAddresses = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/user/${userId}`);
      if (!response.ok) throw new Error('Failed to load addresses from backend');
      const data = await response.json();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load addresses from backend:', e);
    }
  };

  const addOrUpdateAddress = async (address) => {
    const user = currentUserRef.current;
    if (!user?.id) return { success: false, error: 'Not authenticated' };
    try {
      const payload = {
        ...address,
        id: address.id && typeof address.id === 'number' ? address.id : null,
      };

      const response = await fetch(`${API_BASE_URL}/addresses/user/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to save address to database');
      }

      await loadAddresses(user.id);
      return { success: true };
    } catch (e) {
      console.error('Failed to save address to DB:', e);
      return { success: false, error: e.message };
    }
  };

  const deleteAddress = async (addressId) => {
    const user = currentUserRef.current;
    if (!user?.id) return { success: false, error: 'Not authenticated' };
    try {
      if (typeof addressId === 'string' && addressId.startsWith('addr_')) {
        setAddresses((prev) => prev.filter((a) => a.id !== addressId));
        return { success: true };
      }

      const response = await fetch(`${API_BASE_URL}/addresses/${addressId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete address from database');

      await loadAddresses(user.id);
      return { success: true };
    } catch (e) {
      console.error('Failed to delete address from DB:', e);
      return { success: false, error: e.message };
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const loadedCats = await fetchCategories(appRole === 'admin');
        await loadStoredUser(loadedCats);
        if (appRole === 'user') {
          await Promise.all([loadWalletBalance(), fetchOffers()]);
        }
      } catch (e) {
        console.error('AppContext init error:', e);
      } finally {
        setIsAuthLoading(false);
      }
    };
    init();
  }, [appRole]);

  const loadStoredUser = async (loadedCats = categoriesRef.current) => {
    try {
      const storedUser = await AsyncStorage.getItem('@currentUser');
      if (storedUser) {
        let user = JSON.parse(storedUser);
        updateCurrentUserState(user);

        if (user?.id) {
          try {
            const response = await fetch(`${API_BASE_URL}/auth/user/${user.id}`);
            if (response.ok) {
              const freshUser = await response.json();
              user = freshUser;
              updateCurrentUserState(freshUser);
              await AsyncStorage.setItem('@currentUser', JSON.stringify(freshUser));
            }
          } catch (e) {
            console.error('Failed to refresh user profile from backend:', e);
          }

          if (appRole === 'provider' || user.isAvailable !== undefined) {
            await fetchProviderBookings(user.id, loadedCats);
          } else if (appRole === 'user') {
            await fetchUserBookings(user.id, loadedCats);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load user from storage:', error);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers`);
      if (response.ok) {
        const data = await response.json();
        setOffers(Array.isArray(data) ? data : []);
        return data;
      }
    } catch (error) {
      console.error('Failed to fetch offers:', error);
    }
    return [];
  };

  const addOffer = async (text) => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (response.ok) {
        await fetchOffers();
        return { success: true };
      }
    } catch (error) {
      console.error('Failed to add offer:', error);
      return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to add offer' };
  };

  const deleteOffer = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchOffers();
        return { success: true };
      }
    } catch (error) {
      console.error('Failed to delete offer:', error);
      return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to delete offer' };
  };

  const fetchCategories = async (all = false) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories${all ? '?all=true' : ''}`);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        categoriesRef.current = list;
        setCategories(list);
        return list;
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setIsCategoriesLoading(false);
    }
    return [];
  };

  const login = async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: email }),
      });
      if (!response.ok) {
        return { success: false, error: 'Invalid credentials or backend error' };
      }
      const user = await response.json();
      updateCurrentUserState(user);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
      await fetchUserBookings(user.id, categoriesRef.current);
      return { success: true, user };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: 'Network Error: Could not reach backend' };
    }
  };

  const logout = async () => {
    webSocketService.disconnect();
    updateCurrentUserState(null);
    setBookings([]);
    setActiveBooking(null);
    setAddresses([]);
    setOffers([]);
    try {
      await AsyncStorage.multiRemove(['@currentUser', '@adminLoggedIn']);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  };

  const providerLogin = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/pro/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        return { success: false, error: 'Invalid credentials' };
      }
      const user = await response.json();
      updateCurrentUserState(user);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
      await fetchProviderBookings(user.id, categoriesRef.current);
      return { success: true, user };
    } catch (error) {
      console.error('Provider login failed:', error);
      return { success: false, error: 'Network Error: Could not reach backend' };
    }
  };

  const updateProviderStatus = async (proId, isAvailable) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable }),
      });
      if (response.ok) {
        const updatedPro = await response.json();
        updateCurrentUserState(updatedPro);
        await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedPro));
        return { success: true };
      }
      return { success: false, error: 'Failed to update status' };
    } catch (error) {
      console.error('Failed to update status:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const registerPendingProvider = async (name, email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/pro/register-pending`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      if (response.ok) {
        return { success: true };
      }
      const errorMsg = await response.text();
      try {
        const errorJson = JSON.parse(errorMsg);
        return { success: false, error: errorJson.message || errorJson.error || 'Failed to register' };
      } catch (e) {
        return { success: false, error: errorMsg || 'Failed to register' };
      }
    } catch (error) {
      console.error('registerPendingProvider failed:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const registerCustomer = async (name, email, phone) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone }),
      });
      if (response.ok) {
        return { success: true };
      }
      const errorMsg = await response.text();
      try {
        const errorJson = JSON.parse(errorMsg);
        return { success: false, error: errorJson.message || errorJson.error || 'Failed to register' };
      } catch (e) {
        return { success: false, error: errorMsg || 'Failed to register' };
      }
    } catch (error) {
      console.error('registerCustomer failed:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const fetchPendingProviders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/pending`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('fetchPendingProviders failed:', error);
      return [];
    }
  };

  const approveProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/approve`, { method: 'PUT' });
      if (response.ok) return { success: true };
      return { success: false, error: 'Failed to approve provider' };
    } catch (error) {
      console.error('approveProvider failed:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const softDeleteProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/soft-delete`, { method: 'PUT' });
      if (response.ok) return { success: true };
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('softDeleteProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const suspendProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/suspend`, { method: 'PUT' });
      if (response.ok) return { success: true };
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('suspendProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const activateProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/activate`, { method: 'PUT' });
      if (response.ok) return { success: true };
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('activateProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const addCategoryMapping = async (proId, categoryId, serviceItemId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId, serviceItemId }),
      });
      if (response.ok) return { success: true };
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('addCategoryMapping error:', e);
      return { success: false, error: e.message };
    }
  };

  const fetchCategoryMappings = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/categories`);
      if (response.ok) return await response.json();
      return [];
    } catch (e) {
      console.error('fetchCategoryMappings error:', e);
      return [];
    }
  };

  const deleteCategoryMapping = async (mappingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/categories/${mappingId}`, {
        method: 'DELETE',
      });
      if (response.ok) return { success: true };
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('deleteCategoryMapping error:', e);
      return { success: false, error: e.message };
    }
  };

  const rejectProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/reject`, { method: 'DELETE' });
      if (response.ok) return { success: true };
      return { success: false, error: 'Failed to reject provider' };
    } catch (error) {
      console.error('rejectProvider failed:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const demoLogin = () => {
    const demoUser = {
      id: 9999,
      name: 'Demo User',
      email: 'demo@example.com',
      phone: '+1234567890',
      avatarColor: '#6C63FF',
      address: '123 Demo Street, Silicon Valley',
    };
    updateCurrentUserState(demoUser);
    const dummyBooking = {
      id: 'demo-booking-1',
      categoryId: 'cleaning',
      categoryIcon: '🧹',
      categoryColor: '#FF6B6B',
      serviceName: 'Deep Home Cleaning',
      status: 'active',
      pro: {
        name: 'Alex Smith',
        rating: 4.9,
        eta: '10 mins',
        color: '#4CAF50',
      },
      price: 1500,
      address: demoUser.address,
    };
    AsyncStorage.setItem('@currentUser', JSON.stringify(demoUser)).catch(console.error);
    setBookings([dummyBooking]);
    setActiveBooking(dummyBooking);
  };

  const fetchUserBookings = async (userId, cats = categoriesRef.current) => {
    if (!userId) return;
    try {
      if (appRole === 'provider' || currentUserRef.current?.isAvailable !== undefined) {
        return fetchProviderBookings(userId, cats);
      }
      const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`);
      if (response.ok) {
        const data = await response.json();
        const mappedData = mapBookingsWithCategories(data, cats);
        setBookings(mappedData);
        const active = mappedData.find((b) => {
          if (b.status === 'searching') {
            if (b.createdAt) {
              const ageMs = Date.now() - new Date(b.createdAt).getTime();
              return ageMs < 3 * 60 * 1000;
            }
            return false;
          }
          return b.status === 'active' || b.status === 'in_progress';
        });
        setActiveBooking(active || null);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    }
  };

  const fetchProviderBookings = async (proId, cats = categoriesRef.current) => {
    if (!proId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/pro/${proId}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(mapBookingsWithCategories(data, cats));
      }
    } catch (error) {
      console.error('Failed to fetch provider bookings:', error);
    }
  };

  const fetchAvailableBookings = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/available?proId=${proId}`);
      if (response.ok) return await response.json();
      return [];
    } catch (error) {
      console.error('Failed to fetch available bookings:', error);
      return [];
    }
  };

  const startBooking = async (bookingId, proId, otp) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/start?proId=${proId}&otp=${otp}`, {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        const targetProId = proId || currentUserRef.current?.id;
        if (targetProId) {
          await fetchProviderBookings(targetProId, categoriesRef.current);
        }
        return { success: true, booking: data };
      }
      try {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Invalid OTP' };
      } catch (e) {
        const errText = await response.text();
        return { success: false, error: errText || 'Invalid OTP' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const completeBooking = async (bookingId, proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/complete`, {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        if (proId) {
          await fetchProviderBookings(proId, categoriesRef.current);
        } else if (currentUserRef.current?.id) {
          await fetchUserBookings(currentUserRef.current.id, categoriesRef.current);
        }
        return { success: true, booking: data };
      }
      try {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Failed to complete job' };
      } catch (e) {
        const errText = await response.text();
        return { success: false, error: errText || 'Failed to complete job' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const rateBooking = async (bookingId, rating, feedback) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/bookings/${bookingId}/rate?rating=${rating}&feedback=${encodeURIComponent(feedback || '')}`,
        { method: 'POST' }
      );
      if (response.ok) {
        const data = await response.json();
        if (currentUserRef.current?.id) {
          await fetchUserBookings(currentUserRef.current.id, categoriesRef.current);
        }
        return { success: true, booking: data };
      }
      return { success: false, error: 'Failed to submit rating' };
    } catch (error) {
      console.error('Failed to rate booking:', error);
      return { success: false, error: error.message };
    }
  };

  const acceptBooking = async (bookingId, proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/accept?proId=${proId}`, {
        method: 'PATCH',
      });
      if (response.ok) {
        await fetchProviderBookings(proId, categoriesRef.current);
        return { success: true };
      }
      return { success: false, error: 'Failed to accept booking. It may have been taken.' };
    } catch (error) {
      console.error('Failed to accept booking:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const fetchBookingById = async (bookingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`);
      if (response.ok) return await response.json();
      return null;
    } catch (error) {
      console.error('Failed to fetch booking details:', error);
      return null;
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, { method: 'DELETE' });
      if (response.ok) {
        await fetchCategories(appRole === 'admin');
        return { success: true };
      }
      return { success: false, error: 'Failed' };
    } catch (error) {
      console.error('Failed to delete category:', error);
      return { success: false, error: error.message };
    }
  };

  const deleteService = async (serviceId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/${serviceId}`, { method: 'DELETE' });
      if (response.ok) {
        await fetchCategories(appRole === 'admin');
        return { success: true };
      }
      return { success: false, error: 'Failed' };
    } catch (error) {
      console.error('Failed to delete service:', error);
      return { success: false, error: error.message };
    }
  };

  const createBooking = async ({ category, service, scheduledDate, scheduledTime, duration, address, notes }) => {
    const user = currentUserRef.current;
    if (!user?.id) {
      throw new Error('User not authenticated');
    }
    const price = service.unit === 'hr' && duration ? service.price * duration : service.price;

    const payload = {
      user: { id: user.id },
      categoryId: category.id,
      serviceId: service.id,
      type: scheduledDate ? 'SCHEDULED' : 'INSTANT',
      scheduledDate: scheduledDate || null,
      scheduledTime: scheduledTime || null,
      duration: duration || null,
      price,
      address: address || user.address,
      notes,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Server returned status ${response.status}`);
      }

      const newBooking = await response.json();
      if (!newBooking || !newBooking.status) {
        throw new Error('Invalid response: Booking status is missing');
      }

      const enhancedBooking = {
        ...newBooking,
        status: String(newBooking.status).toLowerCase(),
        categoryIcon: category.icon,
        categoryColor: category.color,
        serviceName: service.name,
      };

      setBookings((prev) => [enhancedBooking, ...prev]);

      if (!scheduledDate) {
        setActiveBooking(enhancedBooking);
      }
      return enhancedBooking;
    } catch (error) {
      console.error('Failed to create booking:', error);
      throw error;
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });
      if (response.ok) {
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)));
        if (activeBooking?.id === bookingId) setActiveBooking(null);
      }
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status?status=${status.toUpperCase()}`, {
        method: 'PATCH',
      });
      if (response.ok) {
        const updated = await response.json();
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: updated.status } : b)));
        return { success: true };
      }
      return { success: false, error: 'Failed to update booking status' };
    } catch (error) {
      console.error('Failed to update booking status:', error);
      return { success: false, error: error.message };
    }
  };

  const updateProviderProfile = async (proId, profileData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (response.ok) {
        const updatedPro = await response.json();
        const merged = { ...(currentUserRef.current || {}), ...updatedPro };
        updateCurrentUserState(merged);
        await AsyncStorage.setItem('@currentUser', JSON.stringify(merged));
        return { success: true, user: merged };
      }
      const errText = await response.text();
      return { success: false, error: errText || 'Failed to update profile.' };
    } catch (error) {
      console.error('Failed to update provider profile:', error);
      return { success: false, error: 'Network Error' };
    }
  };

  const requestBookingOTP = async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        return { success: true };
      }
      try {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Failed to send OTP' };
      } catch (e) {
        return { success: false, error: 'Failed to send OTP' };
      }
    } catch (error) {
      console.error('Failed to request OTP:', error);
      return { success: false, error: error.message };
    }
  };

  const updateProfilePic = async (file) => {
    const user = currentUserRef.current;
    if (!user?.id) return { success: false, error: 'Not authenticated' };
    try {
      const data = new FormData();
      data.append('image', file);

      const response = await fetch(`${API_BASE_URL}/auth/user/${user.id}/profile-pic`, {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to upload profile picture');
      }

      const updatedUser = await response.json();
      updateCurrentUserState(updatedUser);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (e) {
      console.error('Failed to upload profile picture:', e);
      return { success: false, error: e.message };
    }
  };

  const updateCustomerProfile = async (profileData) => {
    const user = currentUserRef.current;
    if (!user?.id) return { success: false, error: 'Not authenticated' };
    try {
      const updatedUser = {
        ...user,
        name: `${profileData.firstName} ${profileData.lastName}`.trim(),
        phone: profileData.phone,
        email: profileData.email,
      };
      updateCurrentUserState(updatedUser);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (e) {
      console.error('Failed to update profile:', e);
      return { success: false, error: e.message };
    }
  };

  const loadWalletBalance = async () => {
    try {
      const stored = await AsyncStorage.getItem('@walletBalance');
      if (stored !== null) {
        const parsed = parseFloat(stored);
        if (Number.isFinite(parsed)) {
          setWalletBalance(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load wallet balance:', e);
    }
  };

  const addToWallet = async (amount) => {
    const parsedAmount = parseFloat(amount);
    if (!Number.isFinite(parsedAmount)) {
      return { success: false, error: 'Invalid wallet amount' };
    }
    try {
      let nextBalance = 0;
      setWalletBalance((prev) => {
        const base = Number.isFinite(prev) ? prev : 0;
        nextBalance = base + parsedAmount;
        return nextBalance;
      });
      await AsyncStorage.setItem('@walletBalance', nextBalance.toString());
      return { success: true, balance: nextBalance };
    } catch (e) {
      console.error('Failed to add to wallet:', e);
      return { success: false, error: e.message };
    }
  };

  const verifyBookingOTP = async (email, otp, latitude = null, longitude = null, name = null) => {
    try {
      const payload = { email, otp };
      if (latitude !== null && longitude !== null) {
        payload.latitude = latitude.toString();
        payload.longitude = longitude.toString();
      }
      if (name !== null) {
        payload.name = name;
      }
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const user = await response.json();
        updateCurrentUserState(user);
        await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
        await fetchUserBookings(user.id, categoriesRef.current);
        return { success: true, user };
      }
      return { success: false, error: 'Invalid OTP' };
    } catch (error) {
      console.error('Failed to verify OTP:', error);
      return { success: false, error: error.message };
    }
  };

  const getUpcomingBookings = () =>
    bookings.filter((b) => {
      const s = b.status?.toLowerCase();
      return s === 'upcoming' || s === 'active' || s === 'in_progress';
    });

  const getPastBookings = () =>
    bookings.filter((b) => {
      const s = b.status?.toLowerCase();
      return s === 'completed' || s === 'cancelled';
    });

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthLoading,
        login,
        logout,
        demoLogin,
        providerLogin,
        updateProviderStatus,
        fetchProviderBookings,
        registerPendingProvider,
        fetchPendingProviders,
        approveProvider,
        rejectProvider,
        softDeleteProvider,
        suspendProvider,
        activateProvider,
        addCategoryMapping,
        fetchCategoryMappings,
        deleteCategoryMapping,
        registerCustomer,
        fetchAvailableBookings,
        acceptBooking,
        fetchBookingById,
        bookings,
        activeBooking,
        fetchUserBookings,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        requestBookingOTP,
        verifyBookingOTP,
        startBooking,
        completeBooking,
        updateProviderProfile,
        rateBooking,
        getUpcomingBookings,
        getPastBookings,
        categories,
        isCategoriesLoading,
        fetchCategories,
        deleteCategory,
        deleteService,
        addresses,
        addOrUpdateAddress,
        deleteAddress,
        updateProfilePic,
        updateCustomerProfile,
        walletBalance,
        addToWallet,
        offers,
        addOffer,
        deleteOffer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
