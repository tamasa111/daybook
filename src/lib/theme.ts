import { Platform, useColorScheme } from 'react-native';

export interface Theme {
  scheme: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  danger: string;
  shadow: string;
  fonts: {
    serif: string;
    sans: string;
  };
}

const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif",
});

const sans = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
});

const shared = {
  fonts: { serif: serif as string, sans: sans as string },
};

export const lightTheme: Theme = {
  scheme: 'light',
  background: '#FAF6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EDE3',
  text: '#241F1A',
  textMuted: '#8A7F73',
  border: '#E7DED1',
  accent: '#A9522C',
  accentSoft: '#F4E3D7',
  onAccent: '#FFF8F2',
  danger: '#B3261E',
  shadow: 'rgba(36, 31, 26, 0.08)',
  ...shared,
};

export const darkTheme: Theme = {
  scheme: 'dark',
  background: '#141210',
  surface: '#1D1A17',
  surfaceAlt: '#26221E',
  text: '#F3EDE5',
  textMuted: '#9C9186',
  border: '#2E2924',
  accent: '#E38F63',
  accentSoft: '#3A2A21',
  onAccent: '#1A120D',
  danger: '#F2B8B5',
  shadow: 'rgba(0, 0, 0, 0.4)',
  ...shared,
};

export function getTheme(scheme: string | null | undefined): Theme {
  return scheme === 'dark' ? darkTheme : lightTheme;
}

export function useTheme(): Theme {
  return getTheme(useColorScheme());
}
