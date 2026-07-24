import { ViewStyle } from 'react-native';

export const colors = {
  // Brand
  primary:       '#00C896',   // verde esmeralda
  primaryDark:   '#009E78',
  primaryLight:  '#00C89620',
  accent:        '#F5C842',   // dourado
  accentLight:   '#F5C84220',

  // Backgrounds
  background:    '#0A0A14',
  surface:       '#12121F',
  surfaceLight:  '#1C1C2E',
  card:          '#181828',

  // Text
  textPrimary:   '#FFFFFF',
  textSecondary: '#9E9EBA',
  textMuted:     '#5A5A7A',

  // Status
  border:        '#252540',
  success:       '#00C896',
  error:         '#FF5C5C',
  warning:       '#F5C842',

  // Positive / Negative
  positive:      '#00E5A0',
  negative:      '#FF6B6B',
} as const;

export const shadows = {
  glow: {
    shadowColor: '#00C896',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  } satisfies ViewStyle,
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  } satisfies ViewStyle,
} as const;

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
} as const;

export const radius = {
  sm:   8,
  md:   12,
  lg:   20,
  xl:   28,
  full: 999,
} as const;

export const fontSizes = {
  xs:  11,
  sm:  13,
  md:  15,
  lg:  18,
  xl:  24,
  xxl: 36,
  hero: 52,
} as const;
