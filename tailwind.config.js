// tailwind.config.js
module.exports = {
  darkMode: 'class',
  content: ['./*.html', './js/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#F5E6E8',
        secondary: '#D8E2DC',
        accent: '#FF7F50',
        'background-light': '#f6f7f8',
        'background-dark': '#111c21',
        'text-dark': '#333333',
        'text-light': '#f1f1f1',
        'soft-pink': '#F8C8DC',
        'light-lavender': '#E6E6FA',
        'mint-green': '#B2DFDB',
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        full: '9999px',
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
};