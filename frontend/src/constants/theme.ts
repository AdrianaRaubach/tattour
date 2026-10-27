/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  dark: {
    text: '#4C5666',
    textStrong: '#111111',
    background: '#ffffff',
    backgroundElement: '#6155F5',
    backgroundSelected: '#8279eb',
    textSecondary: '#60646C',
    textBtn: '#ffffff',
    backgroundInput: '#f6f6f6',
    backgroundCard: '#fbfbfb',
    textInput: '#1e1e1ecb',
    textSelected: '#f6f6f6',
    placeholder: '#A4ABB8',
    tabIcon: '#808080',
    tabBorder: '#D9DBE0',
    panelGlass: 'rgba(255, 255, 255, 0.45)',
    statusColorApproved: '#34A853',
    statusColorPending: '#FBBC05',
    statusColorAvaiable: '#4285F4',
    statusColorCancelled: '#EA4335'
  },
  light: {
    text: '#ffffff',
    textStrong: '#ffffff',
    background: '#000000',
    backgroundElement: '#6155F5',
    backgroundSelected: '#8279eb',
    textSecondary: '#B0B4BA',
    textBtn: '#ffffff',
    backgroundInput: '#1e1e1ecb',
    backgroundCard: '#1e1e1ecb',
    textInput: '#cdcdcd',
    textSelected: '#f6f6f6',
    placeholder: '#60646C',
    tabIcon: '#8A8F98',
    tabBorder: '#2A2A2A',
    panelGlass: 'rgba(255, 255, 255, 0.06)',
    statusColorApproved: '#34A853',
    statusColorPending: '#FBBC05',
    statusColorAvaiable: '#4285F4',
    statusColorCancelled: '#EA4335'
  },
} as const;

// Nomes registrados em useFonts (app/_layout.tsx). Com fonte customizada o peso vem da família, não do fontWeight.
export const FontFamily = {
  logo: 'LoversQuarrel_400Regular',
  light: 'RedHatText_300Light',
  regular: 'RedHatText_400Regular',
  medium: 'RedHatText_500Medium',
  semiBold: 'RedHatText_600SemiBold',
  bold: 'RedHatText_700Bold',
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
