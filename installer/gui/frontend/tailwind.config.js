/** Palette is taken from the ARKlight logo: silver, near-black, crimson. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 900: '#0a0a0f', 800: '#12131a', 700: '#1b1d27' },
        steel: { 50: '#f6f7f9', 100: '#eceef2', 200: '#d9dce3', 300: '#c0c4ce', 400: '#9096a5', 500: '#6b7182', 700: '#3a3e4c', 900: '#161821' },
        crimson: { 300: '#f08a91', 400: '#e5535d', 500: '#d4202c', 600: '#b3121d', 700: '#8c0d17' },
      },
      fontFamily: {
        sans: ['"Segoe UI Variable Text"', '"Segoe UI"', 'ui-sans-serif', '-apple-system', 'BlinkMacSystemFont', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', '"Cascadia Mono"', '"SF Mono"', 'Consolas', 'Menlo', 'monospace'],
      },
    },
  },
};
