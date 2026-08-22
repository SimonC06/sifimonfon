/** GymTracker — design tokens
 *  Direction "Graphite & Orange". NativeWind v4 (darkMode via colorScheme).
 *  Usage: bg-bg dark:bg-bg-dark, text-text dark:text-text-dark, etc.
 */
module.exports = {
  content: ['./src/app/**/*.{js,jsx,ts,tsx}', './src/components/**/*.{js,jsx,ts,tsx}', './src/features/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg:            { DEFAULT: '#F4F5F2', dark: '#101210' },
        surface:       { DEFAULT: '#FFFFFF', dark: '#191C18' },
        'surface-alt': { DEFAULT: '#EDEEE9', dark: '#22261F' },
        border:        { DEFAULT: '#E3E5DF', dark: '#2A2E27' },
        text:          { DEFAULT: '#14160F', dark: '#F1F3EC' },
        muted:         { DEFAULT: '#6E7268', dark: '#8D9287' },
        faint:         { DEFAULT: '#9BA093', dark: '#5C6157' },

        accent:          { DEFAULT: '#EE5F14', dark: '#FF7A2F' },
        'accent-pressed':{ DEFAULT: '#CC4C0A', dark: '#E8621A' },
        'accent-soft':   { DEFAULT: '#FDEDE3', dark: '#2A1810' },
        'accent-line':   { DEFAULT: '#F8D5C0', dark: '#4A2A16' },
        onAccent:        { DEFAULT: '#FFF6F0', dark: '#1A0E06' },

        danger:       { DEFAULT: '#C64A3A', dark: '#FF6B5E' },
        'danger-soft':{ DEFAULT: '#FBE9E7', dark: '#241614' },
        onDanger:     { DEFAULT: '#FFF6F5', dark: '#1A0B09' },
        success:      { DEFAULT: '#2E9E5B', dark: '#4ADE80' },
        'success-soft':{ DEFAULT: '#E8F3EC', dark: '#12241A' },
        warning:      { DEFAULT: '#B8860B', dark: '#F5C542' },
      },
      borderRadius: { card: '18px', field: '14px', pill: '999px', chip: '999px' },
      fontFamily: {
        sans:  ['SpaceGrotesk_400Regular'],
        medium:['SpaceGrotesk_500Medium'],
        semi:  ['SpaceGrotesk_600SemiBold'],
        bold:  ['SpaceGrotesk_700Bold'],
        mono:  ['JetBrainsMono_500Medium'],
        'mono-bold': ['JetBrainsMono_700Bold'],
      },
      fontSize: {
        micro: ['10px', '14px'], caption: ['11px', '15px'], small: ['12.5px', '17px'],
        body:  ['15px', '21px'], lead: ['17px', '23px'],
        h3: ['20px', '24px'], h2: ['26px', '29px'], h1: ['34px', '36px'], metric: ['40px', '40px'],
      },
    },
  },
  plugins: [],
};
