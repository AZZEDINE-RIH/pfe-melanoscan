/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hospital: {
          50: '#f0f4f8',
          100: '#dbe3ed',
          200: '#bdcddc',
          300: '#90acca',
          400: '#5e85b4',
          500: '#3e6399',
          600: '#2f4c7c',
          700: '#273e66',
          800: '#233656',
          900: '#1e2c47',
          950: '#111827', // Slate/Navy base
        },
        clinical: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6', // Teal/Cyan main accent
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        }
      }
    },
  },
  plugins: [],
}
