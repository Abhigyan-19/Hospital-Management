/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f2a30',
        teal: {
          50: '#effaf8',
          100: '#d6f2ed',
          200: '#aee5dc',
          500: '#148f85',
          600: '#0f736b',
          700: '#0b5954',
          800: '#084542',
          900: '#063331',
        },
        navy: {
          50: '#f3f7fa',
          100: '#e1ebf1',
          200: '#c7d9e4',
          400: '#6e97b0',
          500: '#3c6e8c',
          700: '#21475e',
          800: '#18374b',
          900: '#0f2534',
        },
        success: '#1d7a55',
        warning: '#a86b14',
        danger: '#b93b3b',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(15, 42, 48, 0.08), 0 4px 12px -4px rgba(15, 42, 48, 0.04)',
        elevated: '0 22px 48px -18px rgba(15, 42, 48, 0.16), 0 8px 20px -8px rgba(15, 42, 48, 0.06)',
      },
    },
  },
  plugins: [],
};
