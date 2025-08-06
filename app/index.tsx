import React from 'react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_700Bold,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
} from '@expo-google-fonts/montserrat';
import { OpenSans_700Bold, OpenSans_600SemiBold, OpenSans_400Regular } from '@expo-google-fonts/open-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import analytics from '@react-native-firebase/analytics';
import Toast from 'react-native-toast-message';
import { initializeFeatureFlags } from '@/app/services/featureFlags';
import { SuperwallProvider } from 'expo-superwall';

import 'expo-dev-client';
import 'react-native-gesture-handler';

const SUPERWALL_PUBLIC_API_KEY = process.env.EXPO_PUBLIC_SUPERWALL_PUBLIC_API_KEY;

// Import i18n configuration
import '@/app/i18n';

import AppNavigation from './navigation/AppNavigation';

import store from './redux/store/configureStore';
import { View } from 'react-native';

const queryClient = new QueryClient();

// Initialize feature flags
initializeFeatureFlags().catch(console.error);

export default function Index() {
  const [fontsLoaded] = useFonts({
    MontserratRegular: Montserrat_400Regular,
    MontserratMedium: Montserrat_500Medium,
    MontserratBold: Montserrat_700Bold,
    MontserratSemiBold: Montserrat_600SemiBold,
    OpenSansSemiBold: OpenSans_600SemiBold,
    OpenSansRegular: OpenSans_400Regular,
    OpenSansBold: OpenSans_700Bold,
  });

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <SuperwallProvider apiKeys={{ ios: SUPERWALL_PUBLIC_API_KEY, android: SUPERWALL_PUBLIC_API_KEY }}>
          <SafeAreaProvider>{fontsLoaded ? <AppNavigation /> : <View></View>}</SafeAreaProvider>
        </SuperwallProvider>
      </QueryClientProvider>
      <Toast />
    </Provider>
  );
}
