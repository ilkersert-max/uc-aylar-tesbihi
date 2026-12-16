import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// relative base: dist/ Capacitor icinde ve dosya olarak acilirken de calisir
export default defineConfig({
  plugins: [react()],
  base: './',
});
