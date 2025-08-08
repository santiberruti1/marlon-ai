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
import Toast from 'react-native-toast-message';
import { SuperwallProvider } from 'expo-superwall';
import { View } from 'react-native';

import 'expo-dev-client';
import 'react-native-gesture-handler';

// Import i18n configuration
import '@/app/i18n';

import AppNavigation from './navigation/AppNavigation';
import store from './redux/store/configureStore';
import { analytics } from './services/analytics/mixpanel';
import { getData, getUserId, keys } from './utils/asyncStorage';

const SUPERWALL_PUBLIC_API_KEY = process.env.EXPO_PUBLIC_SUPERWALL_PUBLIC_API_KEY;
const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN || process.env.MIXPANEL_TOKEN;

const queryClient = new QueryClient();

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

  React.useEffect(() => {
    const initAnalytics = async () => {
      await analytics.init(MIXPANEL_TOKEN);
      const userId = await getUserId();
      await analytics.identify(userId);

      const savedPais = await getData(keys.pais);
      const savedEdad = await getData(keys.edad);
      analytics.setUserProperties({
        userId,
        country: savedPais || undefined,
        age: savedEdad || undefined,
      });
      analytics.registerSuperProperties({
        userId,
        country: savedPais || undefined,
        age: savedEdad || undefined,
      });
    };
    initAnalytics();
  }, []);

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
