export const OFFLINE_MODE = Number(process.env.EXPO_PUBLIC_OFFLINE_MODE);
const DELAY = 1000;

export const getOfflineResponse = <T>(response: T, delay = DELAY): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(response), delay));
};
