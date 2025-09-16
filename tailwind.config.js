/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'inter': ['Inter', 'system-ui', 'sans-serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        accent: {
          purple: '#9333ea',
          pink: '#ec4899',
          green: '#10b981',
          amber: '#f59e0b',
          orange: '#ff8041',
          blue: '#2e2af6',
          red: '#f54f4f',
          yellow: '#edc74a',
        },
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        // Bartix-inspired palette
        bartix: {
          cream: '#fcfbfa',
          orange: '#ff8041',
          yellow: '#edc74a',
          blue: '#2e2af6',
          red: '#f54f4f',
          purple: '#9333ea',
          green: '#10b981',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'bartix-rainbow': 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
        'bartix-orange': 'linear-gradient(135deg, #ff8041 0%, #edc74a 100%)',
        'bartix-blue': 'linear-gradient(135deg, #2e2af6 0%, #667eea 100%)',
        'bartix-purple': 'linear-gradient(135deg, #9333ea 0%, #f093fb 100%)',
        'bartix-green': 'linear-gradient(135deg, #10b981 0%, #4facfe 100%)',
        'card-chase': 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        'card-amex': 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
        'card-capital-one': 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
        'card-citi': 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
        'card-discover': 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
        'card-default': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'glow': '0 0 20px rgba(59, 130, 246, 0.5)',
        'glow-orange': '0 0 30px rgba(255, 128, 65, 0.3)',
        'glow-blue': '0 0 30px rgba(46, 42, 246, 0.3)',
        'card': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 20px 40px -12px rgba(0, 0, 0, 0.25)',
        'card-hover': '0 20px 40px -10px rgba(0, 0, 0, 0.15), 0 30px 60px -15px rgba(0, 0, 0, 0.3)',
        '3xl': '0 35px 60px -15px rgba(0, 0, 0, 0.3)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        'card-flip': 'flip 0.6s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': {
            opacity: '1',
            boxShadow: '0 0 20px rgba(255, 128, 65, 0.3)'
          },
          '50%': {
            opacity: '.8',
            boxShadow: '0 0 40px rgba(255, 128, 65, 0.5)'
          },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}