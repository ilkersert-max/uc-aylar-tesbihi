import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// relative base: dist/ Capacitor icinde ve dosya olarak acilirken de calisir
// Iki ayri sayfa: index.html (Uc Aylar) + zikirmatik.html (Genel Zikirmatik)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        zikirmatik: resolve(import.meta.dirname, 'zikirmatik.html'),
      },
    },
  },
});
