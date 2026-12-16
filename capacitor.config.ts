import type { CapacitorConfig } from '@capacitor/cli';

// Taslak kimlik: yayin oncesi kesinlestirilecek.
// Native projeler (android/, ios/) detaylar netlesince `npx cap add android|ios` ile uretilir.
const config: CapacitorConfig = {
  appId: 'com.ilkersert.ucaylartesbihi',
  appName: 'Üç Aylar Tesbihi',
  webDir: 'dist',
};

export default config;
