export const colors = {
  primary: '#F5A623',
  primaryLight: '#FFF3E0',
  background: '#FAFAF8',
  white: '#FFFFFF',
  black: '#1A1A1A',
  gray1: '#333333',
  gray2: '#666666',
  gray3: '#999999',
  gray4: '#CCCCCC',
  gray5: '#EEEEEE',
  border: '#F0F0F0',
  success: '#4CAF50',
  info: '#2196F3',
  warning: '#F5A623',
  cardShadow: 'rgba(0, 0, 0, 0.06)',
};

export const typography = {
  h1: { fontSize: 32, fontWeight: '700', color: colors.black },
  h2: { fontSize: 24, fontWeight: '700', color: colors.black },
  h3: { fontSize: 20, fontWeight: '600', color: colors.black },
  h4: { fontSize: 16, fontWeight: '600', color: colors.black },
  body: { fontSize: 16, color: colors.gray1 },
  bodySmall: { fontSize: 14, color: colors.gray2 },
  caption: { fontSize: 12, color: colors.gray3 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
};