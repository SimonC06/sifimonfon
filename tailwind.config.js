/** NativeWind — dark mode suit automatiquement le thème système (media query). */
module.exports = {
  content: ['./src/app/**/*.{js,jsx,ts,tsx}', './src/components/**/*.{js,jsx,ts,tsx}', './src/features/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#F7F7FB', dark: '#0F1115' },
        surface: { DEFAULT: '#FFFFFF', dark: '#1B1E24' },
        border: { DEFAULT: '#E4E4EC', dark: '#2B2F38' },
        text: { DEFAULT: '#1A1B23', dark: '#F1F1F6' },
        muted: { DEFAULT: '#6B6D7A', dark: '#9A9CAA' },
        accent: { DEFAULT: '#4F46E5', pressed: '#4338CA', dark: '#818CF8' },
        onAccent: { DEFAULT: '#FFFFFF', dark: '#111827' },
        danger: { DEFAULT: '#DC2626', dark: '#F87171' },
        success: { DEFAULT: '#16A34A', dark: '#4ADE80' },
      },
    },
  },
};
