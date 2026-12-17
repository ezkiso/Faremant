import type { Config } from 'tailwindcss';

/**
 * Paleta oficial FAREMANT SPA
 *  - brand   (Azul Corporativo / Médico):  #0055B8
 *  - navy    (Azul Marino Industrial):     #0A1F44
 *  - clinical (Fondo Estéril):             #F4F7FA   (+ blanco #FFFFFF)
 *  - steel   (Gris Acero Inoxidable):      #CBD5E1 / #64748B
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './context/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1200px', '2xl': '1280px' },
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0055B8',
          50: '#EAF2FC',
          100: '#D3E4F8',
          200: '#A8C9F0',
          300: '#6FA3E4',
          400: '#2F7BD1',
          500: '#0A62C6',
          600: '#0055B8',
          700: '#004597',
          800: '#003676',
          900: '#002855',
        },
        navy: {
          DEFAULT: '#0A1F44',
          700: '#153571',
          800: '#0E2A5C',
          950: '#06142D',
        },
        clinical: '#F4F7FA',
        steel: {
          light: '#CBD5E1',
          DEFAULT: '#64748B',
          dark: '#475569',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      spacing: {
        nav: '4.5rem',
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(135deg, #0A1F44 0%, #0E2A5C 55%, #0055B8 135%)',
        'brand-gradient': 'linear-gradient(135deg, #0055B8 0%, #3B8EEA 100%)',
        'steel-sheen':
          'radial-gradient(ellipse at 50% 40%, #FFFFFF 0%, #FFFFFF 50%, #ECF1F6 100%)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(10, 31, 68, 0.06), 0 8px 24px -10px rgba(10, 31, 68, 0.14)',
        'card-hover':
          '0 2px 4px rgba(10, 31, 68, 0.08), 0 18px 40px -14px rgba(0, 85, 184, 0.3)',
        panel: '0 20px 50px -12px rgba(10, 31, 68, 0.35)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

export default config;
