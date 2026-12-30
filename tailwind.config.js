/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#F4F8F6',
          100: '#E5EFEA',
          200: '#CBE0D6',
          300: '#A6C9B9',
          400: '#7DAE99',
          500: '#5A917A',
          600: '#457561',
          700: '#375E4E',
          800: '#2E4C40',
          900: '#263F35',
        },
        cream: {
          50: '#FDFCFA',
          100: '#FAF7F2',
          200: '#F3ECE2',
          300: '#E8DDD0',
        },
        navy: {
          700: '#334155',
          800: '#1E2D3D',
          900: '#13202E',
        },
        terracotta: {
          50: '#FDF4F0',
          100: '#FAE6DC',
          500: '#D47B5A',
          600: '#BC6443',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(30, 45, 61, 0.06), 0 2px 8px -2px rgba(30, 45, 61, 0.04)',
        card: '0 10px 30px -10px rgba(69, 117, 97, 0.12), 0 2px 6px -2px rgba(30, 45, 61, 0.04)',
        elevated: '0 20px 45px -15px rgba(19, 32, 46, 0.14)',
      },
    },
  },
  plugins: [],
};
