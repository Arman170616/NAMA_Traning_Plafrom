/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        nama: {
          primary: '#0EA5E9',
          secondary: '#10B981',
          accent: '#F59E0B',
          dark: '#0F172A',
          darker: '#020817',
          card: 'rgba(255,255,255,0.05)',
          border: 'rgba(255,255,255,0.10)',
        },
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(14,165,233,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.05) 1px, transparent 1px)",
        'hero-gradient': 'linear-gradient(135deg, #020817 0%, #0F172A 40%, #0C1A2E 70%, #0A1628 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        'primary-gradient': 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)',
        'green-gradient': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        'amber-gradient': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          from: { boxShadow: '0 0 20px rgba(14,165,233,0.3)' },
          to: { boxShadow: '0 0 40px rgba(14,165,233,0.6), 0 0 60px rgba(14,165,233,0.2)' },
        },
      },
    },
  },
  plugins: [],
};
