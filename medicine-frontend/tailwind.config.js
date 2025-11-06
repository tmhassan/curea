/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Forest Green Primary Palette
        primary: {
          50: '#f0fdf4',   // Very light mint
          100: '#dcfce7',  // Light mint
          200: '#bbf7d0',  // Mint
          300: '#86efac',  // Light emerald
          400: '#4ade80',  // Emerald
          500: '#22c55e',  // Main emerald
          600: '#16a34a',  // Forest green (primary)
          700: '#15803d',  // Dark forest
          800: '#166534',  // Very dark forest
          900: '#14532d',  // Deepest forest
        },
        // Forest Green Secondary Palette
        forest: {
          whisper: '#f0fdf4',   // Whisper green
          mist: '#dcfce7',      // Green mist
          sage: '#bbf7d0',      // Sage green
          mint: '#86efac',      // Fresh mint
          emerald: '#4ade80',   // Light emerald
          pine: '#22c55e',      // Pine green
          forest: '#16a34a',    // Main forest green
          deep: '#15803d',      // Deep forest
          dark: '#166534',      // Dark forest
          shadow: '#14532d',    // Shadow forest
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'display': ['Poppins', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'gradient': 'gradient 15s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(22, 163, 74, 0.5)' },
          '100%': { boxShadow: '0 0 30px rgba(22, 163, 74, 0.8)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      boxShadow: {
        'forest': '0 4px 6px -1px rgba(22, 163, 74, 0.1), 0 2px 4px -1px rgba(22, 163, 74, 0.06)',
        'forest-md': '0 4px 6px -1px rgba(22, 163, 74, 0.2), 0 2px 4px -1px rgba(22, 163, 74, 0.1)',
        'forest-lg': '0 10px 15px -3px rgba(22, 163, 74, 0.2), 0 4px 6px -2px rgba(22, 163, 74, 0.1)',
        'forest-xl': '0 20px 25px -5px rgba(22, 163, 74, 0.2), 0 10px 10px -5px rgba(22, 163, 74, 0.1)',
        'forest-2xl': '0 25px 50px -12px rgba(22, 163, 74, 0.25)',
        'forest-glow': '0 0 20px rgba(22, 163, 74, 0.5)',
        'forest-glow-lg': '0 0 30px rgba(22, 163, 74, 0.6)',
      },
    },
  },
  plugins: [],
}
