import type { TextStyle } from 'react-native';

export const colors = {
  background: '#0B0F14',
  surface: '#141B24',
  surfaceRaised: '#1D2733',
  border: '#26313F',
  text: '#F2F5F9',
  textMuted: '#93A1B3',
  accent: '#5B8DEF',
  accentSoft: 'rgba(91, 141, 239, 0.16)',
  live: '#FF4D6D',
  danger: '#FF7A7A',
  overlay: 'rgba(6, 9, 13, 0.72)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  title: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 13, fontWeight: '600' },
  caption: { fontSize: 12, letterSpacing: 0.2 },
} satisfies Record<string, TextStyle>;
