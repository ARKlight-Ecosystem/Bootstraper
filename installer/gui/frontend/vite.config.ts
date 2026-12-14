import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// Builds straight into ../resources, which Neutralino serves as its
// documentRoot. emptyOutDir stays false: resources/ also holds icons/ and
// js/neutralino.js, which are not build output.
export default defineConfig({
  plugins: [preact()],
  base: '/',
  build: {
    outDir: '../resources',
    emptyOutDir: false,
    target: 'safari13', // system webviews (WebKitGTK, WKWebView) can be old
    cssTarget: 'safari13',
  },
});
