import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { keys, getData, storeData, getUserId } from '../utils/asyncStorage';

import { setEdad, setModo, setPais, setSuscripcionActiva } from '../redux/slices/appSlice';
import { Modos, Paises, RangosEdades } from '../types/general';

import Purchases from 'react-native-purchases';
import { Platform } from 'react-native';
import { initializeDailyCounter, MODO_DEFAULT } from '../utils/quota';
import { RootState } from '../redux/store/rootReducer';
import OnboardingFlow from '../screens/OnboardingFlow/OnboardingFlow';
import { completeOnboarding } from '../store/slices/onboardingSlice';
import { useSuperwall } from 'expo-superwall';
import { migrateExistingSubscription } from '../utils/subscriptionMigration';

const SUSCRIPCION_ACTIVA = Number(process.env.EXPO_PUBLIC_SUSCRIPCION_ACTIVA);

const APIKeys = {
  apple: process.env.EXPO_PUBLIC_REVENUE_CAT_APPLE || '',
  google: process.env.EXPO_PUBLIC_REVENUE_CAT_GOOGLE || '',
};

interface Props {
  children: React.ReactNode;
}

const CargarConfiguracion: React.FC<Props> = ({ children }) => {
  const { isCompleted } = useSelector((state: RootState) => state.onboarding);
  const dispatch = useDispatch();
  const [datoFaltante, setDatoFaltante] = useState(false);
  const superwall = useSuperwall();

  useEffect(() => {
    initializeDailyCounter();

    const checkConfiguration = async () => {
      const savedPais = await getData(keys.pais);
      const savedEdad = await getData(keys.edad);
      const onboardingCompleted = await getData(keys.onboardingCompleted);

      // If we have the data in AsyncStorage, set it in Redux
      if (savedPais) {
        dispatch(setPais(savedPais as Paises));
      }
      if (savedEdad) {
        dispatch(setEdad(savedEdad as RangosEdades));
      }

      // Check if we need to show onboarding
      if (!savedPais || !savedEdad || onboardingCompleted !== 'true') {
        setDatoFaltante(true);
      } else {
        setDatoFaltante(false);
      }
    };

    checkConfiguration();

    getData(keys.modo).then((savedName) => {
      if (!savedName) savedName = MODO_DEFAULT;
      console.log('modo: ', savedName);
      dispatch(setModo(savedName as Modos));
    });
  }, [isCompleted]);

  useEffect(() => {
    const setOnboardingCompleted = async () => {
      const onboardingCompleted = await getData(keys.onboardingCompleted);
      if (onboardingCompleted === 'true') return;

      const savedPais = await getData(keys.pais);
      const savedEdad = await getData(keys.edad);

      if (savedPais) {
        dispatch(setPais(savedPais as Paises));
      }
      if (savedEdad) {
        dispatch(setEdad(savedEdad as RangosEdades));
      }

      // Check if we need to show onboarding
      if (savedPais && savedEdad) {
        console.log('setting onboarding completed premium user');
        await storeData(keys.onboardingCompleted, 'true');
        dispatch(completeOnboarding());
      }
    };

    const setup = async () => {
      // Configure RevenueCat first
      Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);

      if (Platform.OS == 'ios') {
        Purchases.configure({ apiKey: APIKeys.apple });
      } else {
        Purchases.configure({ apiKey: APIKeys.google });
      }

      // Use comprehensive migration utility for existing subscribers
      console.log('🚀 Starting subscription migration process...');
      const migrationResult = await migrateExistingSubscription(superwall);

      console.log('Migration result:', migrationResult);

      // ALWAYS identify user to Superwall (not just subscribers)
      if (superwall && migrationResult.userId) {
        try {
          console.log('🆔 Identifying user to Superwall:', migrationResult.userId);
          await superwall.identify(migrationResult.userId);
          console.log('✅ User identified to Superwall');
        } catch (error) {
          console.log('❌ Failed to identify user to Superwall:', error);
        }
      }

      if (migrationResult.hasActiveSubscription) {
        console.log('✅ Active subscription found via:', migrationResult.migrationMethod);
        dispatch(setSuscripcionActiva(true));
        await setOnboardingCompleted();

        // Set user attributes in Superwall for subscribers
        const savedPais = await getData(keys.pais);
        const savedEdad = await getData(keys.edad);

        if (superwall && migrationResult.userId) {
          try {
            const userAttributes = {
              pais: savedPais || 'unknown',
              edad: savedEdad || 'unknown',
              subscriptionStatus: 'active',
              platform: Platform.OS,
              migrationMethod: migrationResult.migrationMethod,
            };

            await superwall.setUserAttributes(userAttributes);
            console.log('Superwall user attributes set:', userAttributes);
          } catch (error) {
            console.log('Failed to set Superwall attributes:', error);
          }
        }
      } else {
        console.log('❌ No active subscription found');
        // User is not subscribed or migration failed
        // Superwall will handle paywall presentation when needed
      }
    };

    if (SUSCRIPCION_ACTIVA) {
      dispatch(setSuscripcionActiva(true));
      setOnboardingCompleted();
      return;
    }

    setup().catch(console.log);
  }, []);

  // Only show onboarding if we're missing data or onboarding is not completed
  if (datoFaltante) return <OnboardingFlow />;

  return <>{children}</>;
};

export default CargarConfiguracion;
