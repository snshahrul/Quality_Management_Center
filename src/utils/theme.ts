export const Colors = {
  primary: '#3B82F6',
  primaryLight: '#60A5FA',
  primaryDark: '#1D4ED8',
  secondary: '#F59E0B',
  secondaryLight: '#FBBF24',
  background: '#0A0E1A',
  surface: '#141926',
  surfaceElevated: '#1C2335',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
  text: '#E2E8F0',
  textSecondary: '#94A3B8',
  textLight: '#64748B',
  border: '#1E293B',
  disabled: '#475569',
  cardShadow: '#000000',
  white: '#FFFFFF',
  black: '#000000',
  inputBg: '#1E293B',
  headerBg: '#0F172A',
};

export const Typography = {
  h1: { fontSize: 26, fontWeight: 'bold' as const, color: Colors.text },
  h2: { fontSize: 22, fontWeight: 'bold' as const, color: Colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: Colors.text },
  h4: { fontSize: 16, fontWeight: '600' as const, color: Colors.text },
  body: { fontSize: 15, color: Colors.text },
  bodySmall: { fontSize: 13, color: Colors.text },
  caption: { fontSize: 12, color: Colors.textSecondary },
  button: { fontSize: 15, fontWeight: '600' as const },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
};
