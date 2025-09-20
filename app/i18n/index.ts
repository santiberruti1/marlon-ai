import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, NativeModules } from 'react-native';

// Import translations
import en from './translations/en.json';
import es from './translations/es.json';
import { keys } from '../utils/asyncStorage';
import { Paises } from '../types/general';

export const languages = {
  español: 'es',
  ingles: 'en',
};

// Mapping between countries and languages
const countryToLanguage: Record<Paises, string> = {
  [Paises.Argentina]: languages.español,
  [Paises.Bolivia]: languages.español,
  [Paises.Chile]: languages.español,
  [Paises.Colombia]: languages.español,
  [Paises.CostaRica]: languages.español,
  [Paises.Cuba]: languages.español,
  [Paises.Ecuador]: languages.español,
  [Paises.ElSalvador]: languages.español,
  [Paises.España]: languages.español,
  [Paises.Guatemala]: languages.español,
  [Paises.Honduras]: languages.español,
  [Paises.Mexico]: languages.español,
  [Paises.Nicaragua]: languages.español,
  [Paises.Panama]: languages.español,
  [Paises.Paraguay]: languages.español,
  [Paises.Peru]: languages.español,
  [Paises.RepublicaDominicana]: languages.español,
  [Paises.Uruguay]: languages.español,
  [Paises.Venezuela]: languages.español,
  [Paises.EstadosUnidos]: languages.ingles,
  [Paises.Canada]: languages.ingles,
  [Paises.Inglaterra]: languages.ingles,
  [Paises.Australia]: languages.ingles,
  [Paises.NuevaZelanda]: languages.ingles,
  [Paises.Irlanda]: languages.ingles,
  [Paises.Escocia]: languages.ingles,
  [Paises.Gales]: languages.ingles,
  [Paises.Sudafrica]: languages.ingles,
  [Paises.Jamaica]: languages.ingles,
  [Paises.Singapur]: languages.ingles,
  [Paises.Filipinas]: languages.ingles,
  [Paises.India]: languages.ingles,
};

// Get device language without using expo-localization
const getDeviceLanguage = () => {
  // iOS
  if (Platform.OS === 'ios') {
    return (
      NativeModules.SettingsManager?.settings?.AppleLocale ||
      NativeModules.SettingsManager?.settings?.AppleLanguages[0] || // iOS 13
      languages.español
    );
  }

  // Android
  if (Platform.OS === 'android') {
    return NativeModules.I18nManager?.localeIdentifier || languages.español;
  }

  return languages.español; // Default fallback
};

// Create i18n instance
const i18n = new I18n({
  en,
  es,
});

// Set default locale
i18n.defaultLocale = languages.español;

// Initialize language
const initializeLanguage = async () => {
  try {
    // First try to get saved language
    const savedLanguage = await AsyncStorage.getItem(keys.userLanguage);
    if (savedLanguage) {
      i18n.locale = savedLanguage;
      return;
    }

    // If no saved language, check country
    const savedCountry = await AsyncStorage.getItem(keys.pais);
    if (savedCountry) {
      // Use the countryToLanguage mapping
      const languageForCountry = countryToLanguage[savedCountry as Paises];
      i18n.locale = languageForCountry || languages.español;
      return;
    }

    // If no saved country, use device language
    const deviceLang = getDeviceLanguage().split(/[-_]/)[0];
    i18n.locale = deviceLang === 'en' ? languages.ingles : languages.español;
  } catch (error) {
    console.error('Error initializing language:', error);
    i18n.locale = languages.español;
  }
};

// Initialize language immediately
initializeLanguage();

// Helper function to change language
export const changeLanguage = async (language: string) => {
  try {
    i18n.locale = language;
    await AsyncStorage.setItem(keys.userLanguage, language);
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

export default i18n;
