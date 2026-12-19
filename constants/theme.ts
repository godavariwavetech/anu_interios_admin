/**
 * ANU Interiors & Furnishings — design tokens
 * Extracted from the Figma design (crimson + dark-maroon + cream).
 */

export const colors = {
  // Brand
  primary: '#D21F3C',        // crimson — buttons, active states, accents
  primaryDark: '#B01732',
  primaryTint: '#FDE7EB',    // light pink wash (badges, soft buttons)

  // Dark maroon header gradient
  headerTop: '#5C1019',
  headerBottom: '#2E0A0D',

  // Surfaces
  background: '#F7F4EF',     // app cream background
  card: '#FFFFFF',
  cardBorder: '#EFEAE2',

  // Text
  textPrimary: '#1A1A1A',
  textSecondary: '#6E6E6E',
  textMuted: '#9A958C',
  onDark: '#FFFFFF',
  onDarkMuted: '#E7C9CD',

  // Status
  success: '#2E7D45',
  successBg: '#E3F3E8',
  warning: '#C8871A',
  warningBg: '#FBEFD3',
  info: '#2E6BD2',
  infoBg: '#E4ECFB',
  pink: '#B02A42',
  pinkBg: '#F7D9DE',

  // Misc
  divider: '#ECE7DF',
  iconMuted: '#8A8A8A',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const font = {
  // RN maps these to platform system fonts; swap for Inter via expo-font later.
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    display: 34,
    stat: 28,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '800',
  },
} as const;

export const shadow = {
  card: {
    shadowColor: '#2E0A0D',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;
