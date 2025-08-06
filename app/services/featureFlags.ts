import remoteConfig from '@react-native-firebase/remote-config';

// Feature flag keys
export const FEATURE_FLAGS = {
  SHOW_SUBSCRIPTION_CLOSE_BUTTON: 'show_subscription_close_button',
  ANDROID_ANNUAL_PRICE: 'android_annual_price',
} as const;

type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

// Default values for feature flags
const DEFAULT_VALUES = {
  [FEATURE_FLAGS.SHOW_SUBSCRIPTION_CLOSE_BUTTON]: false,
  [FEATURE_FLAGS.ANDROID_ANNUAL_PRICE]: true,
};

// Initialize Remote Config
export const initializeFeatureFlags = async () => {
  try {
    console.log('Initializing Remote Config with defaults:', DEFAULT_VALUES);
    await remoteConfig().setDefaults(DEFAULT_VALUES);

    // Set minimum fetch interval to 0 for development
    await remoteConfig().setConfigSettings({
      minimumFetchIntervalMillis: 0,
    });

    console.log('Fetching and activating Remote Config...');
    const activated = await remoteConfig().fetchAndActivate();
    console.log('Remote Config activated:', activated);

    // Log all current values
    const allValues = remoteConfig().getAll();
    console.log('Current Remote Config values:', allValues);
  } catch (error) {
    console.error('Error initializing feature flags:', error);
  }
};

// Get feature flag value
export const getFeatureFlag = (key: FeatureFlagKey): boolean => {
  const configKey = FEATURE_FLAGS[key];
  const value = remoteConfig().getValue(configKey);
  console.log(`Getting feature flag ${key}:`, {
    key,
    configKey,
    value: value.asBoolean(),
    source: value.getSource(),
  });
  return value.asBoolean();
};

export const printAllRemoteConfigValues = () => {
  const allKeys = remoteConfig().getAll();
  console.log('All Remote Config values:');
  for (const key in allKeys) {
    if (allKeys.hasOwnProperty(key)) {
      console.log(`${key}: ${allKeys[key].asString()}`);
    }
  }
};
