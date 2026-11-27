/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        navy: {
          900: '#0B162C',
          800: '#13223F',
          700: '#1E335A',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15, 35, 75, 0.06), 0 1px 4px -1px rgba(15, 35, 75, 0.04)',
        'soft-blue': '0 12px 32px -8px rgba(37, 99, 235, 0.16)',
      },
    },
  },
  plugins: [],
};
