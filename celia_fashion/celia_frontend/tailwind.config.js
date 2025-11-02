/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  
  theme: {
    extend: {
      // ألوان CELIA FASHION الفاخرة
      colors: {
        // الألوان الأساسية - درجات العاجي
        ivory: {
          50: '#FFFCF7',
          100: '#FDF6E3', // الأساسي
          200: '#F9F0D8',
          300: '#F5EAC9',
          400: '#F1E4BA',
          500: '#EDDEAB',
          600: '#E9D89C',
          700: '#E5D28D',
          800: '#E1CC7E',
          900: '#DDC66F',
        },
        
        // الألوان الثانوية - ذهبية خافتة
        gold: {
          50: '#FFFEF7',
          100: '#FEF8E1',
          200: '#FCF0C3',
          300: '#FAE8A5',
          400: '#F8E087',
          500: '#F6D869', // أساسي
          600: '#F4D04B',
          700: '#F2C82D',
          800: '#F0C00F',
          900: '#EEB801',
        },
        
        // الألوان النارية - روزي خافت
        blush: {
          50: '#FEF9F7',
          100: '#FDF3EF',
          200: '#FBE7DF',
          300: '#F9DBCF',
          400: '#F7CFBF',
          500: '#F5C3AF', // أساسي
          600: '#F3B79F',
          700: '#F1AB8F',
          800: '#EF9F7F',
          900: '#ED936F',
        },
        
        // ألوان النص - رمادية داكنة
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155', // أساسي
          800: '#1E293B',
          900: '#0F172A',
        },
        
        // ألوان الحالة
        success: {
          50: '#F0FDF4',
          500: '#22C55E',
          600: '#16A34A',
        },
        error: {
          50: '#FEF2F2',
          500: '#EF4444',
          600: '#DC2626',
        },
        warning: {
          50: '#FFFBEB',
          500: '#F59E0B',
          600: '#D97706',
        },
        info: {
          50: '#F0F9FF',
          500: '#3B82F6',
          600: '#2563EB',
        },
      },
      
      // الخطوط - نظام طباعة فاخر
      fontFamily: {
        display: ['Playfair Display', 'serif'], // للعناوين الرئيسية
        heading: ['Cormorant Garamond', 'serif'], // للعناوين الفرعية
        body: ['Inter', 'sans-serif'], // للنص العام
        mono: ['JetBrains Mono', 'monospace'], // للكود
      },
      
      // أحجام الخطوط
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      
      // المسافات - نظام واسع للمساحات البيضاء
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
        '160': '40rem',
        '176': '44rem',
        '192': '48rem',
        '208': '52rem',
        '224': '56rem',
        '240': '60rem',
        '256': '64rem',
      },
      
      // أقواس منحنية
      borderRadius: {
        'none': '0',
        'sm': '0.125rem',
        'md': '0.375rem',
        'lg': '0.5rem',
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        'full': '9999px',
        '4xl': '2rem',
      },
      
      // الظلال - ظلال ناعمة فاخرة
      boxShadow: {
        'luxury': '0 4px 6px -1px rgba(212, 175, 55, 0.1), 0 2px 4px -1px rgba(212, 175, 55, 0.06)',
        'luxury-md': '0 10px 15px -3px rgba(212, 175, 55, 0.1), 0 4px 6px -2px rgba(212, 175, 55, 0.05)',
        'luxury-lg': '0 20px 25px -5px rgba(212, 175, 55, 0.1), 0 10px 10px -5px rgba(212, 175, 55, 0.04)',
        'luxury-xl': '0 25px 50px -12px rgba(212, 175, 55, 0.25)',
        'soft': '0 2px 15px 0 rgba(0, 0, 0, 0.05)',
        'soft-md': '0 4px 20px 0 rgba(0, 0, 0, 0.08)',
        'soft-lg': '0 10px 40px 0 rgba(0, 0, 0, 0.1)',
      },
      
      // التحريك - حركات ناعمة
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-in-up': 'fadeInUp 0.5s ease-out',
        'fade-in-down': 'fadeInDown 0.5s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'bounce-gentle': 'bounceGentle 2s infinite',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
      },
      
      // فترات التحريك
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
        '500': '500ms',
        '700': '700ms',
        '1000': '1000ms',
      },
      
      // منحنيات التحريك
      transitionTimingFunction: {
        'luxury': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'soft': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      
      // شفافية الألوان
      backgroundColor: {
        'luxury-gradient': 'linear-gradient(135deg, #FDF6E3 0%, #F5EAC9 100%)',
        'gold-gradient': 'linear-gradient(135deg, #F6D869 0%, #F4D04B 100%)',
        'blush-gradient': 'linear-gradient(135deg, #F5C3AF 0%, #F3B79F 100%)',
      },
      
      // تدرجات النص
      backgroundImage: {
        'luxury-gradient': 'linear-gradient(135deg, #F6D869 0%, #F4D04B 100%)',
        'text-gold': 'linear-gradient(135deg, #F6D869 0%, #F4D04B 100%)',
        'text-ivory': 'linear-gradient(135deg, #FDF6E3 0%, #F9F0D8 100%)',
      },
      
      // معاينة الخطوط
      backdropBlur: {
        xs: '2px',
      },
      
      // خواص الزجاج المطفي
      backdropBrightness: {
        75: '.75',
        80: '.80',
        85: '.85',
        90: '.90',
        95: '.95',
      },
    },
  },
  
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
    require('@tailwindcss/container-queries'),
    
    // إضافة إضافية للنماذج
    function({ addUtilities, theme }) {
      const newUtilities = {
        '.text-balance': {
          'text-wrap': 'balance',
        },
        '.text-pretty': {
          'text-wrap': 'pretty',
        },
        '.text-wrap-anywhere': {
          'overflow-wrap': 'anywhere',
        },
        // ظلال مخصصة للنصوص
        '.text-luxury-shadow': {
          'text-shadow': '0 2px 4px rgba(212, 175, 55, 0.1)',
        },
        '.text-luxury-shadow-lg': {
          'text-shadow': '0 4px 8px rgba(212, 175, 55, 0.15)',
        },
        // حدود فاخرة
        '.border-luxury': {
          'border-color': theme('colors.gold.500'),
        },
        '.border-luxury-light': {
          'border-color': theme('colors.ivory.200'),
        },
        // متحرك مع hover
        '.hover-lift': {
          'transition': 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            'transform': 'translateY(-2px)',
            'box-shadow': theme('boxShadow.luxury-md'),
          },
        },
        // focus فاخر
        '.focus-luxury': {
          '&:focus': {
            'outline': 'none',
            'box-shadow': `0 0 0 3px ${theme('colors.gold.200')}`,
            'border-color': theme('colors.gold.500'),
          },
        },
      };
      
      addUtilities(newUtilities, ['responsive', 'hover']);
    },
  ],
  
  // تعطيل Lint لفئات CSS غير المستخدمة في التطوير
  purge: {
    enabled: process.env.NODE_ENV === 'production',
    content: [
      './pages/**/*.{js,ts,jsx,tsx}',
      './components/**/*.{js,ts,jsx,tsx}',
      './app/**/*.{js,ts,jsx,tsx}',
    ],
  },
};