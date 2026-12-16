import { Platform } from 'react-native';

export const APP_ENV = process.env.EXPO_PUBLIC_API_ENV || 'production'; // 'local' | 'production'

const hasWindowLocation =
  typeof window !== 'undefined' &&
  typeof window.location !== 'undefined' &&
  typeof window.location.hostname === 'string';

const isProduction =
  APP_ENV === 'production' ||
  (hasWindowLocation &&
    (window.location.hostname.includes('onrender.com') ||
      window.location.hostname.includes('vercel.app') ||
      window.location.protocol === 'https:'));

const prodHost = process.env.EXPO_PUBLIC_API_HOST || 'golive-uplo.onrender.com';
const PROD_URL = `https://${prodHost}/api`;

const localHost =
  Platform.OS === 'web' && hasWindowLocation && window.location.hostname
    ? window.location.hostname
    : process.env.EXPO_PUBLIC_LOCAL_API_HOST || '192.168.29.240';

const LOCAL_URL = `http://${localHost}:8083/api`;

export const API_BASE_URL = isProduction ? PROD_URL : LOCAL_URL;

// Base URL without /api
export const BASE_URL = isProduction
  ? `https://${prodHost}`
  : `http://${localHost}:8083`;
