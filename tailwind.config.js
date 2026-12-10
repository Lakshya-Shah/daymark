/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          light: '#F7F7F3',
          dark: '#121515',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#191D1C',
          elevated: '#232826',
        },
        ink: {
          DEFAULT: '#202521',
          dark: '#FAFAFA',
        },
        stone: {
          muted: '#606961',
          dark: '#ADB7B0',
        },
        forest: {
          DEFAULT: '#315C4B',
          hover: '#264A3C',
          dark: '#9CCDB7',
          light: '#E7EEE7',
        },
        sage: {
          DEFAULT: '#E7EEE7',
          dark: '#26372E',
        },
        sand: {
          DEFAULT: '#EDE4D5',
          dark: '#2D2821',
        },
        terracotta: {
          DEFAULT: '#C8795A',
          hover: '#B56749',
          dark: '#E08A6B',
        },
        border: {
          editorial: '#DEE3DC',
          dark: '#303833',
        }
      },
      fontFamily: {
        serif: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(28, 35, 27, 0.03)',
        'subtle': '0 1px 3px 0 rgba(32, 37, 31, 0.04), 0 1px 2px -1px rgba(32, 37, 31, 0.04)',
        'elevated': '0 10px 25px -5px rgba(28, 35, 27, 0.07), 0 8px 10px -6px rgba(28, 35, 27, 0.04)',
        'card': '0 2px 8px -1px rgba(32, 37, 31, 0.05)',
        'float': '0 20px 35px -8px rgba(28, 35, 27, 0.12), 0 10px 15px -5px rgba(28, 35, 27, 0.04)',
      },
      borderRadius: {
        'editorial': '10px',
      }
    },
  },
  plugins: [],
}
