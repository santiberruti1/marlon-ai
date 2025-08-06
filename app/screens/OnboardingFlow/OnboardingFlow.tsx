import React, { useEffect, useState, useMemo } from 'react';
import { OnboardingScreen } from './components/OnboardingScreen';
import { getOnboardingConfig } from '../../config/onboardingConfig';
import { OnboardingResponse } from '../../types/onboarding';
import { useNavigation } from '@react-navigation/native';
import { AppNavigatorProp } from '../../types/navigation';
import { useDispatch } from 'react-redux';
import { setPais, setEdad } from '../../redux/slices/appSlice';
import { keys, storeData } from '../../utils/asyncStorage';
import { Paises, RangosEdades } from '../../types/general';
import { completeOnboarding } from '../../redux/slices/onboardingSlice';
import i18n from '../../i18n';
import { useSuperwallPaywall } from '../../hooks/useSuperwallPaywall';
import { useSelector } from 'react-redux';
import { AppState } from '../../types/state';
import { sortCountriesWithDetectedFirst } from '../../utils/deviceCountry';
import { getCountryEmoji } from '../../utils/countryEmoji';

const OnboardingFlow: React.FC = () => {
  const navigation = useNavigation<AppNavigatorProp>();
  const dispatch = useDispatch();
  const [config, setConfig] = useState(getOnboardingConfig());
  const { showPaywall } = useSuperwallPaywall();
  const { suscripcionActiva } = useSelector((state: AppState) => state.app);

  // Cache the sorted country list to prevent reordering after selection
  const sortedCountries = useMemo(() => {
    return sortCountriesWithDetectedFirst(Object.values(Paises));
  }, []); // Empty dependency array ensures this only runs once

  // Update config when language changes
  useEffect(() => {
    const updateConfig = () => {
      const newConfig = getOnboardingConfig();
      
      // Find the country screen and update it with our cached sorted countries
      const countryScreenIndex = newConfig.screens.findIndex(screen => screen.id === 'country');
      if (countryScreenIndex !== -1 && newConfig.screens[countryScreenIndex].type === 'question') {
        newConfig.screens[countryScreenIndex].options = sortedCountries.map((pais, index) => ({
          id: `${pais}_${index}`, // Add index to make IDs unique
          label: pais,
          description: '',
          icon: getCountryEmoji(pais),
        }));
      }
      
      setConfig(newConfig);
    };

    // Initial update
    updateConfig();

    // Subscribe to language changes
    i18n.onChange(updateConfig);

    // No need to unsubscribe as i18n-js doesn't provide a way to do so
    // and the subscription is automatically cleaned up when the component unmounts
  }, [sortedCountries]);

  const handleOnboardingComplete = async (responses: OnboardingResponse[]) => {
    // Handle country and age selections
    const countryResponse = responses.find((r) => r.screenId === 'country');
    const ageResponse = responses.find((r) => r.screenId === 'age');

    if (countryResponse) {
      // Extract country name from ID (format: "CountryName_index")
      const selectedCountryId = countryResponse.selectedOptionId;
      const selectedCountry = selectedCountryId.split('_')[0] as Paises;
      dispatch(setPais(selectedCountry));
      await storeData(keys.pais, selectedCountry);
    }

    if (ageResponse) {
      const selectedAge = ageResponse.selectedOptionId as RangosEdades;
      dispatch(setEdad(selectedAge));
      await storeData(keys.edad, selectedAge);
    }

    // Handle other responses
    const platformsResponse = responses.find((r) => r.screenId === 'platforms');
    const goalsResponse = responses.find((r) => r.screenId === 'goals');
    const experienceResponse = responses.find((r) => r.screenId === 'experience');

    // Set onboarding as completed in both AsyncStorage and Redux
    await storeData(keys.onboardingCompleted, 'true');
    dispatch(completeOnboarding());

    // Show paywall immediately after onboarding if user is not subscribed
    if (!suscripcionActiva) {
      console.log('🚀 OnboardingFlow: Showing paywall after onboarding completion');
      try {
        await showPaywall('campaign_trigger'); // Use same placement as other flows for consistency
        console.log('✅ OnboardingFlow: Paywall triggered successfully');
      } catch (error) {
        console.error('❌ OnboardingFlow: Failed to show paywall:', error);
      }
    }
  };

  return <OnboardingScreen config={config} onComplete={handleOnboardingComplete} />;
};

// Make sure to export the component as default
export default OnboardingFlow;
