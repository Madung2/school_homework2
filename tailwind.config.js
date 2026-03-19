/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette: dark navy base, purple accents.
        navy: {
          950: '#060814',
          900: '#0b0f22',
          850: '#0e1530',
          800: '#101a38',
          750: '#141f44',
          700: '#17214a',
        },
        panel: {
          700: '#111c3d',
          650: '#0f1734',
          600: '#0d1530',
        },
        line: {
          DEFAULT: 'rgba(147, 51, 234, 0.35)', // purple-ish border
          soft: 'rgba(59, 130, 246, 0.25)', // blue-ish border
        },
        brand: {
          purple: '#aa3bff',
          purple2: '#c084fc',
          lavender: '#a78bfa',
          coral: '#fb7c5a',
          amber: '#ffb86b',
          green: '#34d399',
        },
      },
      boxShadow: {
        soft: '0 18px 50px rgba(0,0,0,0.35)',
        glow: '0 0 0 1px rgba(170, 59, 255, 0.35), 0 0 30px rgba(170, 59, 255, 0.15)',
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "Liberation Mono", "monospace"],
      },
    },
  },
  plugins: [],
}

