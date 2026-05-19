import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#1a1a1a',
        surface: '#242424',
        'surface-raised': '#2e2e2e',
        border: '#3a3a3a',
        accent: '#e63946',
        'accent-hover': '#c1121f',
        foreground: '#f5f5f5',
        muted: '#9a9a9a',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.625rem',
        lg: '1rem',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
