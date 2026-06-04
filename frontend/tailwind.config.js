/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2c1810',
          hover: '#1a0f0a',
          light: '#8b7e72',
        },
        accent: {
          DEFAULT: '#c8935f',
          hover: '#b07d4a',
          light: 'rgba(200, 147, 95, 0.12)',
        },
        gold: '#c8935f',
        cosmic: '#0a0a1a',
      },
      fontFamily: {
        display: ["Playfair Display", "Noto Serif SC", "serif"],
        body: ["Noto Serif SC", "Georgia", "serif"],
        ui: ["Inter", "Noto Sans SC", "-apple-system", "sans-serif"],
        mono: ["Courier Prime", "JetBrains Mono", "Noto Serif SC", "monospace"],
      },
      borderRadius: {
        'card': '24px',
        'btn': '100px',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'twinkle': 'star-twinkle 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      boxShadow: {
        'card': '0 4px 24px rgba(44, 24, 16, 0.06)',
        'card-hover': '0 8px 40px rgba(44, 24, 16, 0.1)',
        'glow': '0 0 30px rgba(200, 147, 95, 0.25)',
        'elevated': '0 12px 48px rgba(44, 24, 16, 0.12)',
      },
    },
  },
  plugins: [],
};
