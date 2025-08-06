import Purchases from 'react-native-purchases';
import analytics from '@react-native-firebase/analytics';
import { getUserId } from './asyncStorage';

/**
 * Utility functions to help with subscription migration for existing users
 * when transitioning from anonymous to identified users
 */

export interface MigrationResult {
  success: boolean;
  hasActiveSubscription: boolean;
  migrationMethod: 'login' | 'restore' | 'anonymous_check' | 'failed';
  userId?: string;
  error?: string;
}

/**
 * Comprehensive subscription migration for existing users
 * Tries multiple methods to ensure no subscription is lost
 */
export const migrateExistingSubscription = async (superwall?: any): Promise<MigrationResult> => {
  console.log('🔄 Starting subscription migration for existing user...');

  try {
    // Step 1: Try normal user login with generated ID
    const userId = await getUserId();
    console.log('Generated user ID:', userId);

    try {
      const { customerInfo, created } = await Purchases.logIn(userId);
      console.log('customerInfo: ', JSON.stringify(customerInfo, null, 2));
      const hasSubscription = typeof customerInfo.entitlements.active['pro'] !== 'undefined';

      console.log('hasSubscription: ', hasSubscription);

      if (hasSubscription) {
        console.log('✅ Subscription found via user login');

        // Sync with Superwall if available
        if (superwall) {
          await superwall.identify(userId);
          await superwall.setUserAttributes({
            subscriptionStatus: 'active',
            migratedAt: new Date().toISOString(),
          });
        }

        await analytics().logEvent('subscription_migration_success', {
          method: 'login',
          user_created: created,
        });

        return {
          success: true,
          hasActiveSubscription: true,
          migrationMethod: 'login',
          userId,
        };
      }
    } catch (loginError) {
      console.log('❌ User login failed:', loginError);
    }

    // Step 2: Try restore purchases
    console.log('🔄 Attempting purchase restoration...');
    try {
      const restoreInfo = await Purchases.restorePurchases();
      const hasSubscription = typeof restoreInfo.entitlements.active['pro'] !== 'undefined';

      if (hasSubscription) {
        console.log('✅ Subscription found via restore');

        // Sync with Superwall if available
        if (superwall) {
          await superwall.identify(userId);
          await superwall.setUserAttributes({
            subscriptionStatus: 'active',
            restoredAt: new Date().toISOString(),
          });
        }

        await analytics().logEvent('subscription_migration_success', {
          method: 'restore',
        });

        return {
          success: true,
          hasActiveSubscription: true,
          migrationMethod: 'restore',
          userId,
        };
      }
    } catch (restoreError) {
      console.log('❌ Restore failed:', restoreError);
    }

    // Step 3: Check anonymous user status as fallback
    console.log('🔄 Checking anonymous user subscription...');
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      const hasSubscription = typeof customerInfo.entitlements.active['pro'] !== 'undefined';

      if (hasSubscription) {
        console.log('✅ Anonymous subscription found');

        await analytics().logEvent('subscription_migration_success', {
          method: 'anonymous_check',
        });

        return {
          success: true,
          hasActiveSubscription: true,
          migrationMethod: 'anonymous_check',
        };
      }
    } catch (anonymousError) {
      console.log('❌ Anonymous check failed:', anonymousError);
    }

    // No subscription found through any method
    console.log('❌ No active subscription found through any migration method');

    await analytics().logEvent('subscription_migration_no_subscription');

    return {
      success: true, // Migration completed, just no subscription
      hasActiveSubscription: false,
      migrationMethod: 'failed',
      userId,
    };
  } catch (error) {
    console.error('❌ Migration failed completely:', error);

    await analytics().logEvent('subscription_migration_error', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return {
      success: false,
      hasActiveSubscription: false,
      migrationMethod: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

/**
 * Check if user needs manual subscription recovery
 * (for support purposes)
 */
export const checkNeedsManualRecovery = async (): Promise<boolean> => {
  try {
    // Check if we have a user ID but no subscription
    const userId = await getUserId();
    const customerInfo = await Purchases.getCustomerInfo();
    const hasSubscription = typeof customerInfo.entitlements.active['pro'] !== 'undefined';

    // If we have a user ID but no subscription, might need manual recovery
    return !hasSubscription;
  } catch (error) {
    return true; // If we can't check, assume recovery might be needed
  }
};

/**
 * Manual subscription recovery for support cases
 */
export const manualSubscriptionRecovery = async (): Promise<MigrationResult> => {
  console.log('🛠️ Starting manual subscription recovery...');

  try {
    // Force restore purchases
    const restoreInfo = await Purchases.restorePurchases();
    const hasSubscription = typeof restoreInfo.entitlements.active['pro'] !== 'undefined';

    await analytics().logEvent('manual_subscription_recovery', {
      success: hasSubscription,
    });

    return {
      success: true,
      hasActiveSubscription: hasSubscription,
      migrationMethod: 'restore',
    };
  } catch (error) {
    console.error('❌ Manual recovery failed:', error);

    return {
      success: false,
      hasActiveSubscription: false,
      migrationMethod: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
