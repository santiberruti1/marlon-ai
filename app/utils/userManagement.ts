import Purchases from 'react-native-purchases';
import { clearKey, keys, getUserId } from './asyncStorage';

/**
 * Utility functions for managing user identity across RevenueCat and Superwall
 */

// Reset user session - useful for logout or testing
export const resetUserSession = async (superwall?: any) => {
  try {
    console.log('Resetting user session...');
    
    // Reset Superwall user
    if (superwall) {
      await superwall.reset();
      console.log('Superwall user reset');
    }
    
    // Log out from RevenueCat
    try {
      await Purchases.logOut();
      console.log('RevenueCat user logged out');
    } catch (error) {
      console.log('RevenueCat logout not needed or failed:', error);
    }
    
    // Clear stored user ID to generate a new one next time
    await clearKey(keys.userId);
    console.log('User ID cleared from storage');
    
    console.log('User session reset complete');
  } catch (error) {
    console.error('Error resetting user session:', error);
  }
};

// Get current user ID (useful for debugging)
export const getCurrentUserId = async (): Promise<string> => {
  return await getUserId();
};

// Sync user attributes between systems
export const syncUserAttributes = async (superwall: any, additionalAttributes: Record<string, any> = {}) => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const isSubscribed = typeof customerInfo.entitlements.active['pro'] !== 'undefined';
    
    const attributes = {
      subscriptionStatus: isSubscribed ? 'active' : 'inactive',
      lastSyncedAt: new Date().toISOString(),
      ...additionalAttributes,
    };
    
    await superwall.setUserAttributes(attributes);
    console.log('User attributes synced:', attributes);
    
    return attributes;
  } catch (error) {
    console.error('Error syncing user attributes:', error);
    return null;
  }
};