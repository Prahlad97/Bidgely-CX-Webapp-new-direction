import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // Montserrat is the app-wide typeface, loaded via next/font in
        // src/app/layout.tsx as the --font-montserrat CSS variable. We point
        // Tailwind's `font-sans` at it so any component using `font-sans`
        // (HomeDashboard etc.) matches the body default — previously this was
        // Inter, which was never actually loaded, so those subtrees fell back
        // to system-ui (SF/Segoe UI) and looked different from the modal.
        sans: ['var(--font-montserrat)', 'Montserrat', 'system-ui', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
      colors: {
        primary: '#1d5ed8',
        'primary-dark': '#1a4fbb',
        brand: {
          accent: '#9BFFD0',
          purple: '#6D28D9',
        },
      },
    },
  },
  plugins: [],
};

export default config;
