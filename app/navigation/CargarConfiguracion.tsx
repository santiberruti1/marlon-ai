import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Platform } from 'react-native';
import { useSuperwall, useUser } from 'expo-superwall';

import { keys, getData, storeData, getUserId } from '../utils/asyncStorage';
import { setEdad, setModo, setPais, setSuscripcionActiva } from '../redux/slices/appSlice';
import { Modos, Paises, RangosEdades } from '../types/general';
import { initializeDailyCounter, MODO_DEFAULT } from '../utils/quota';
import { RootState } from '../redux/store/rootReducer';
import OnboardingFlow from '../screens/OnboardingFlow/OnboardingFlow';
import { completeOnboarding } from '../store/slices/onboardingSlice';

const SUSCRIPCION_ACTIVA = Number(process.env.EXPO_PUBLIC_SUSCRIPCION_ACTIVA);

interface Props {
  children: React.ReactNode;
}

const CargarConfiguracion: React.FC<Props> = ({ children }) => {
  const { isCompleted } = useSelector((state: RootState) => state.onboarding);
  const dispatch = useDispatch();
  const [datoFaltante, setDatoFaltante] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const superwall = useSuperwall();
  const { user, subscriptionStatus } = useUser();
  console.log('🔍 User:', user);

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
    if (isInitialized || !superwall || !subscriptionStatus) return; // Prevent re-running if already initialized or superwall not ready

    console.log('🚀 Starting Superwall initialization...');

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
        console.log('setting onboarding completed for user');
        await storeData(keys.onboardingCompleted, 'true');
        dispatch(completeOnboarding());
      }
    };

    const setupSuperwallUser = async () => {
      try {
        // Generate or get user ID for Superwall
        const userId = await getUserId();
        console.log('🆔 Setting up Superwall user:', userId);

        // Identify user to Superwall
        await superwall.identify(userId);
        console.log('✅ User identified to Superwall');

        // Set user attributes for better targeting
        const savedPais = await getData(keys.pais);
        const savedEdad = await getData(keys.edad);

        const userAttributes = {
          pais: savedPais || 'unknown',
          edad: savedEdad || 'unknown',
          platform: Platform.OS,
          userId: userId,
        };

        await superwall.setUserAttributes(userAttributes);
        console.log('✅ Superwall user attributes set:', userAttributes);

        // Check if user has active subscription via Superwall
        console.log('🔍 Checking subscription status...');
        try {
          console.log('🔍 User subscription status:', subscriptionStatus);
          if (subscriptionStatus.status === 'ACTIVE') {
            console.log('✅ Subscription confirmed - user has access to features');
            dispatch(setSuscripcionActiva(true));
          } else {
            console.log('❌ No active subscription detected');
          }
        } catch (subscriptionError) {
          console.log('⚠️ Subscription status check failed:', subscriptionError);
        }

        // Complete onboarding if user is subscribed
        // The subscription status is set by the hook, so we don't need to check it here
        await setOnboardingCompleted();

        setIsInitialized(true);
      } catch (error) {
        console.error('❌ Error setting up Superwall user:', error);
        // Set no subscription and mark as initialized to continue
        dispatch(setSuscripcionActiva(false));
        setIsInitialized(true); // Continue even if setup fails
      }
    };

    // Handle offline mode or forced subscription
    if (SUSCRIPCION_ACTIVA) {
      dispatch(setSuscripcionActiva(true));
      setOnboardingCompleted();
      setIsInitialized(true);
      return;
    }

    setupSuperwallUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized, superwall, subscriptionStatus]); // Run when superwall becomes available and not yet initialized. checkSubscriptionStatus and dispatch are intentionally omitted to prevent infinite loops

  // Wait for initialization to complete
  if (!isInitialized) {
    return null; // or a loading component
  }

  // Only show onboarding if we're missing data or onboarding is not completed
  if (datoFaltante) return <OnboardingFlow />;

  return <>{children}</>;
};

export default CargarConfiguracion;
