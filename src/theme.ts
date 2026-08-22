import { useColorScheme } from 'nativewind';

// Valeurs brutes — pour ce qui n'accepte pas de className (SVG, charts, StatusBar,
// couleurs de type de séance stockées en base). Doit rester en phase avec tailwind.config.js.
export const palette = {
  light: {
    bg: '#F4F5F2', surface: '#FFFFFF', surfaceAlt: '#EDEEE9', border: '#E3E5DF',
    text: '#14160F', muted: '#6E7268', faint: '#9BA093',
    accent: '#EE5F14', accentPressed: '#CC4C0A', accentSoft: '#FDEDE3', accentLine: '#F8D5C0', onAccent: '#FFF6F0',
    danger: '#C64A3A', dangerSoft: '#FBE9E7', success: '#2E9E5B', successSoft: '#E8F3EC', warning: '#B8860B',
  },
  dark: {
    bg: '#101210', surface: '#191C18', surfaceAlt: '#22261F', border: '#2A2E27',
    text: '#F1F3EC', muted: '#8D9287', faint: '#5C6157',
    accent: '#FF7A2F', accentPressed: '#E8621A', accentSoft: '#2A1810', accentLine: '#4A2A16', onAccent: '#1A0E06',
    danger: '#FF6B5E', dangerSoft: '#241614', success: '#4ADE80', successSoft: '#12241A', warning: '#F5C542',
  },
} as const;

// Couleurs proposées à l'utilisateur pour un type de séance.
// On stocke la CLÉ en base (pas le hex) pour pouvoir ajuster la palette plus tard.
export const sessionColors = {
  orange:  { light: '#EE5F14', dark: '#FF7A2F', label: 'Orange' },
  blue:    { light: '#4759B8', dark: '#7C93FF', label: 'Bleu' },
  green:   { light: '#2E9E5B', dark: '#4ADE80', label: 'Vert' },
  magenta: { light: '#B3399E', dark: '#E45CFF', label: 'Magenta' },
  cyan:    { light: '#0E8E99', dark: '#3AD6E0', label: 'Cyan' },
  yellow:  { light: '#B8860B', dark: '#F5C542', label: 'Jaune' },
  red:     { light: '#C64A3A', dark: '#FF6B5E', label: 'Rouge' },
  violet:  { light: '#6D4AD8', dark: '#A78BFA', label: 'Violet' },
} as const;

export type SessionColorKey = keyof typeof sessionColors;

export function useThemeColors() {
  const { colorScheme } = useColorScheme();
  return palette[colorScheme === 'dark' ? 'dark' : 'light'];
}
export function useSessionColor(key: SessionColorKey) {
  const { colorScheme } = useColorScheme();
  return sessionColors[key][colorScheme === 'dark' ? 'dark' : 'light'];
}
