import { useColorScheme, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface AppColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  primarySoft: string;
  danger: string;
  dangerSoft: string;
  backdrop: string;
}

// Restrained Academic / Institutional Navy palette (standard for SIS & education portals)
const LIGHT_COLORS: AppColors = {
  background: '#F8F9FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F3F6',
  border: '#E5E7EB',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  primary: '#1E3A8A',
  primaryText: '#FFFFFF',
  primarySoft: '#EEF2FF',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
  backdrop: 'rgba(17, 24, 39, 0.45)',
};

const DARK_COLORS: AppColors = {
  background: '#0B0F17',
  surface: '#121826',
  surfaceMuted: '#1A2233',
  border: '#232D42',
  textPrimary: '#F3F4F6',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  primary: '#3B82F6',
  primaryText: '#FFFFFF',
  primarySoft: '#172554',
  danger: '#F87171',
  dangerSoft: '#2A161A',
  backdrop: 'rgba(0, 0, 0, 0.68)',
};

export function useAppTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    isDark,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
  };
}

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const isCompact = width < 380;
  const isWide = width >= 680;
  const numColumns = isWide ? 2 : 1;
  const horizontalPadding = isCompact ? 16 : isWide ? 28 : 20;
  const contentMaxWidth = 920;

  return {
    width,
    height,
    insets,
    isCompact,
    isWide,
    numColumns,
    horizontalPadding,
    contentMaxWidth,
  };
}
