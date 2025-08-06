import AsyncStorage from '@react-native-async-storage/async-storage';
import analytics from '@react-native-firebase/analytics';
import * as StoreReview from 'expo-store-review';

import { keys } from './asyncStorage';
import { AllowedLimitObject, Modos } from '../types/general';
import store from '../redux/store/configureStore';
import { showToast } from './toast';
import i18n from '@/app/i18n';

const MESSAGE_LIMIT_DAILY = 5;
const MESSAGE_LIMIT_TOTAL = 12;
const MESSAGE_LIMIT_ULTRA_DAILY = 1000;
const MESSAGE_LIMIT_ULTRA_TOTAL = 20000;

//Si se cambia, en appSlice hay que cambiarlo a mano que por alguna razon la variable no anda
export const MODO_DEFAULT = Modos.Seductor;

const handleReview = async () => {
  const isAvailable = await StoreReview.isAvailableAsync();
  if (isAvailable) {
    await incrementMessageLimitCounters();
    StoreReview.requestReview();
  }
};

export const initializeDailyCounter = async () => {
  const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format

  const data = await AsyncStorage.getItem(keys.messageLimits);
  if (data) {
    const parsedData = JSON.parse(data);
    if (parsedData.lastUpdated !== today) {
      // Reset the dailyMessages counter for a new day
      parsedData.dailyMessages = 0;
      parsedData.lastUpdated = today;
      await AsyncStorage.setItem(keys.messageLimits, JSON.stringify(parsedData));
    }
  } else {
    // Initialize the storage object if it doesn't exist
    const newData = {
      totalMessages: 0,
      dailyMessages: 0,
      lastUpdated: today,
    };
    await AsyncStorage.setItem(keys.messageLimits, JSON.stringify(newData));
  }
};

export const checkMessageLimits = async (modo?: Modos): Promise<AllowedLimitObject> => {
  await initializeDailyCounter();

  const data = await AsyncStorage.getItem(keys.messageLimits);
  if (!data) return { allowed: false };

  const currentState = store.getState();
  const suscripcionActiva = currentState.app.suscripcionActiva;

  if (modo && !suscripcionActiva && modo != MODO_DEFAULT) {
    const returnValue = { allowed: false, reason: 'forbidden_modo' };
    await analytics().logEvent('forbidden_modo', {
      modo,
    });
    showToast(
      'info',
      i18n.t('mainComponent.subscriptionRequired.proRequired'),
      i18n.t('mainComponent.subscriptionRequired.proMode', { mode: i18n.t(`modes.${modo}`) })
    );
    return returnValue;
  }

  const { totalMessages, dailyMessages } = JSON.parse(data);

  if (totalMessages == 100 || totalMessages == 500) {
    handleReview();
  }

  // Check the limits
  if (dailyMessages >= MESSAGE_LIMIT_DAILY && !suscripcionActiva) {
    const returnValue = { allowed: false, reason: 'daily_limit_reached' };
    await analytics().logEvent('limitReached', returnValue);
    showToast('info', i18n.t('limits.dailyReached'), i18n.t('limits.subscribe'));
    return returnValue;
  }
  if (totalMessages >= MESSAGE_LIMIT_TOTAL && !suscripcionActiva) {
    const returnValue = { allowed: false, reason: 'total_limit_reached' };
    await analytics().logEvent('limitReached', returnValue);
    showToast('info', i18n.t('limits.totalReached'), i18n.t('limits.subscribe'));
    return returnValue;
  }

  if (dailyMessages >= MESSAGE_LIMIT_ULTRA_DAILY) {
    const returnValue = { allowed: false, reason: 'ultra_daily_limit_reached' };
    await analytics().logEvent('limitReached', returnValue);
    return returnValue;
  }

  if (totalMessages >= MESSAGE_LIMIT_ULTRA_TOTAL) {
    const returnValue = { allowed: false, reason: 'ultra_total_limit_reached' };
    await analytics().logEvent('limitReached', returnValue);
    return returnValue;
  }

  return { allowed: true };
};

export const incrementMessageLimitCounters = async () => {
  await initializeDailyCounter();

  const data = await AsyncStorage.getItem(keys.messageLimits);
  if (!data) return;

  const parsedData = JSON.parse(data);

  parsedData.totalMessages += 1;
  parsedData.dailyMessages += 1;

  await AsyncStorage.setItem(keys.messageLimits, JSON.stringify(parsedData));
};
