/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: '#7d6e58',
        success: '#5d8a66',
        warning: '#d4a84b',
        danger: '#c25450',
        info: '#5a7d9a',
        'brown-50': '#faf9f6',
        'brown-100': '#f5f3ee',
        'brown-200': '#e9e5dd',
        'brown-300': '#d4cdbc',
        'brown-400': '#b8a990',
        'brown-500': '#9a8668',
        'brown-600': '#7d6e58',
        'brown-700': '#5d5142',
        'brown-800': '#4a4136',
        'brown-900': '#3a332c',
        'gold': '#c9a961',
        'bronze': '#8b7355',
        'copper': '#b87333'
      }
    }
  },
  plugins: [],
  corePlugins: {
    preflight: false
  }
}
