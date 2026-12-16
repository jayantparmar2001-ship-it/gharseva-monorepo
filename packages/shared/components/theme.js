// Light theme design system — Snabbitt/Urban Company style
export const COLORS = {
  // Brand
  primary: '#FF6B6B',
  primaryLight: '#FFEAEA',
  primaryDark: '#E55555',
  accent: '#1DB954',
  accentLight: '#E8F8EF',
  success: '#1DB954',
  danger: '#FF4757',
  error: '#FF4757',
  warning: '#FFA502',
  star: '#FFD700',

  // Backgrounds
  bg: '#FFFFFF',
  bgSoft: '#F8F9FD',
  bgCard: '#FFFFFF',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  // Borders
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  // Status
  statusActive: '#1DB954',
  statusPending: '#FFA502',
  statusDone: '#6B7280',

  // Shadow
  shadow: '#1A1A2E',
};

// Clean Slate/Indigo light theme matching the Admin dashboard
export const ADMIN_COLORS = {
  bg: '#f8fafc',
  bgSoft: '#f1f5f9',
  bgCard: '#ffffff',
  border: '#e2e8f0',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  primary: '#4f46e5',
  primaryLight: '#e0e7ff',
  accent: '#10b981',
  accentLight: '#d1fae5',
  danger: '#f43f5e',
  warning: '#f59e0b',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
  colored: (color) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  }),
};

export const FONTS = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  extraBold: 'Outfit_800ExtraBold',
};
