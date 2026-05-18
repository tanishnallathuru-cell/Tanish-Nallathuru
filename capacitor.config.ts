import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vitalityhealth.app',
  appName: 'Vitality Health',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
