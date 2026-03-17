require('dotenv').config();

module.exports = {
  expo: {
    name: 'Application',
    slug: 'Application',
    version: '1.0.0',
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#6366F1',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.anonymous.Application',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        UIBackgroundModes: ['audio'],
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      package: 'com.anonymous.Application',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    runtimeVersion: {
      policy: 'appVersion',
    },
    updates: {
      url: 'https://u.expo.dev/c1872de3-08b8-4cc2-a9ce-c26e76efbd12',
    },
    plugins: [
      'expo-secure-store',
      'expo-asset',
      'expo-video',
      'expo-font',
      'expo-audio',
    ],
    extra: {
      eas: {
        projectId: 'c1872de3-08b8-4cc2-a9ce-c26e76efbd12',
      },
      appPassword: process.env.EXPO_PUBLIC_APP_PASSWORD || '',
    },
  },
};
