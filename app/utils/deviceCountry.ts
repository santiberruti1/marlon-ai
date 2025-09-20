import { Platform, NativeModules } from 'react-native';
import { Paises } from '../types/general';

// Mapping of locale codes to countries
const localeToCountry: Record<string, Paises> = {
  // English speaking countries
  'en-US': Paises.EstadosUnidos,
  'en-CA': Paises.Canada,
  'en-GB': Paises.Inglaterra,
  'en-AU': Paises.Australia,
  'en-NZ': Paises.NuevaZelanda,
  'en-IE': Paises.Irlanda,
  'en-ZA': Paises.Sudafrica,
  'en-JM': Paises.Jamaica,
  'en-SG': Paises.Singapur,
  'en-PH': Paises.Filipinas,
  'en-IN': Paises.India,

  // Spanish speaking countries
  'es-AR': Paises.Argentina,
  'es-BO': Paises.Bolivia,
  'es-CL': Paises.Chile,
  'es-CO': Paises.Colombia,
  'es-CR': Paises.CostaRica,
  'es-CU': Paises.Cuba,
  'es-EC': Paises.Ecuador,
  'es-SV': Paises.ElSalvador,
  'es-ES': Paises.España,
  'es-GT': Paises.Guatemala,
  'es-HN': Paises.Honduras,
  'es-MX': Paises.Mexico,
  'es-NI': Paises.Nicaragua,
  'es-PA': Paises.Panama,
  'es-PY': Paises.Paraguay,
  'es-PE': Paises.Peru,
  'es-DO': Paises.RepublicaDominicana,
  'es-UY': Paises.Uruguay,
  'es-VE': Paises.Venezuela,
};

// Get the full device locale (e.g., 'en-US', 'es-MX')
const getDeviceLocale = (): string => {
  if (Platform.OS === 'ios') {
    const locale =
      NativeModules.SettingsManager?.settings?.AppleLocale ||
      NativeModules.SettingsManager?.settings?.AppleLanguages[0] ||
      'es';
    return locale;
  }

  if (Platform.OS === 'android') {
    const locale = NativeModules.I18nManager?.localeIdentifier || 'es';
    return locale;
  }

  return 'es';
};

// Detect the user's country based on device locale
export const detectDeviceCountry = (): Paises | null => {
  try {
    const locale = getDeviceLocale();

    // Try exact match first (e.g., 'en-US')
    if (localeToCountry[locale]) {
      return localeToCountry[locale];
    }

    // Try with normalized locale (replace _ with -)
    const normalizedLocale = locale.replace('_', '-');
    if (localeToCountry[normalizedLocale]) {
      return localeToCountry[normalizedLocale];
    }

    // Try language-only match for some defaults
    const languageCode = locale.split(/[-_]/)[0].toLowerCase();

    // Default countries for language codes without specific country
    if (languageCode === 'en') {
      return Paises.EstadosUnidos; // Default to US for English
    }
    if (languageCode === 'es') {
      // For Spanish without specific country, don't default to any country
      return null;
    }

    return null;
  } catch (error) {
    console.log('Error detecting device country:', error);
    return null;
  }
};

// Sort countries with the detected country first
export const sortCountriesWithDetectedFirst = (countries: Paises[]): Paises[] => {
  const detectedCountry = detectDeviceCountry();

  if (!detectedCountry) {
    // If no country detected, return alphabetically sorted
    return [...countries].sort((a, b) => a.localeCompare(b));
  }

  // Sort all countries alphabetically
  const sortedCountries = [...countries].sort((a, b) => a.localeCompare(b));

  // Find the alphabetical position of the detected country
  const alphabeticalIndex = sortedCountries.findIndex((country) => country === detectedCountry);

  // If the detected country is already in the first 5 positions alphabetically,
  // just move it to the first position
  if (alphabeticalIndex < 5) {
    const withoutDetected = sortedCountries.filter((country) => country !== detectedCountry);
    return [detectedCountry, ...withoutDetected];
  }

  // If the detected country is not in the first 5, show it twice:
  // once at the beginning and once in its alphabetical position
  return [detectedCountry, ...sortedCountries];
};
