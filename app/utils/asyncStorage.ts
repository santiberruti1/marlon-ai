import AsyncStorage from '@react-native-async-storage/async-storage';

export const keys = {
  pais: 'PAIS',
  edad: 'EDAD',
  modo: 'MODO',
  messageLimits: 'message_limits',
  userLanguage: 'user_language',
  reviewShown: 'review_shown',
  onboardingCompleted: 'onboarding_completed',
  userId: 'USER_ID',
};

export const storeData = async (key: string, value: string) => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.error('Error storing data:', error);
  }
};

export const getData = async (key: string) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value;
  } catch (error) {
    console.error('Error retrieving data:', error);
    return null;
  }
};

export const clearKey = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(key);
    console.log(`Cleared key "${key}" from Async Storage`);
  } catch (error) {
    console.error(`Error clearing key "${key}" from Async Storage:`, error);
  }
};

export const clearAsyncStorage = async () => {
  try {
    await AsyncStorage.clear();
    console.log('AsyncStorage has been cleared!');
  } catch (error) {
    console.error('Error clearing AsyncStorage:', error);
  }
};

// Generate or retrieve a consistent user ID for both RevenueCat and Superwall
export const getUserId = async (): Promise<string> => {
  let userId = await getData(keys.userId);
  if (!userId) {
    // Generate a unique user ID that persists across sessions
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await storeData(keys.userId, userId);
    console.log('Generated new user ID:', userId);
  }
  return userId;
};
