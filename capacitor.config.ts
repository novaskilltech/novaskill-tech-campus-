import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'tech.novaskill.academy',
  appName: 'NovaSkill Academy',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      'academy.novaskill.tech',
      'antigravity.novaskill.tech',
      'buy.stripe.com',
      'checkout.stripe.com',
    ],
  },
  android: {
    backgroundColor: '#0a0f1a',
    allowMixedContent: false,
  },
};

export default config;
