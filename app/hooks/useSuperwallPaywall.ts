import { usePlacement, useSuperwall } from 'expo-superwall';
import type { PaywallInfo, PaywallResult } from 'expo-superwall/build/src/SuperwallExpoModule.types';
import { useDispatch } from 'react-redux';
import { setSuscripcionActiva } from '@/app/redux/slices/appSlice';
import analytics from '@react-native-firebase/analytics';
import Purchases from 'react-native-purchases';

export const useSuperwallPaywall = () => {
  const dispatch = useDispatch();
  const superwall = useSuperwall();

  const { registerPlacement, state: placementState } = usePlacement({
    onError: (err) => {
      console.error('Paywall Error:', err);
      analytics().logEvent('paywall_error', { error: err });
    },
    onPresent: (info: PaywallInfo) => {
      console.log('Paywall Presented:', info);
      analytics().logEvent('paywall_presented', {
        placement: info.presentedByEventWithName || 'unknown',
        paywall: info.identifier,
      });
    },
    onDismiss: async (info: PaywallInfo, result: PaywallResult) => {
      console.log('🚪 Paywall Dismissed:', info, 'Result:', result);

      // 🚀 FAST PATH: Check purchase result first (Superwall knows immediately!)
      if (result.type === 'purchased' || result.type === 'restored') {
        console.log(`✅ ${result.type} detected - activating subscription immediately!`);
        dispatch(setSuscripcionActiva(true));

        // Update Superwall user attributes
        await superwall.setUserAttributes({
          subscriptionStatus: 'active',
          subscriptionActivatedAt: new Date().toISOString(),
        });

        analytics().logEvent('subscription_activated_immediate', {
          placement: info.presentedByEventWithName || 'unknown',
          paywall: info.identifier,
          method: result.type,
        });

        console.log(`🎉 Subscription activated immediately via ${result.type}!`);
        return; // ✅ Done! No need to check RevenueCat
      }

      // Quick exit for declined purchases
      if (result.type === 'declined') {
        console.log('❌ User declined purchase - no subscription check needed');
        return;
      }

      // 🔄 FALLBACK: Only for unclear cases (shouldn't happen often)
      console.log('⚠️ Unexpected result type:', result.type, '- checking RevenueCat as fallback...');

      // Function to check subscription with detailed logging
      const checkSubscriptionStatus = async (attempt = 1) => {
        console.log(`🔍 Checking subscription status (attempt ${attempt})...`);

        // Force RevenueCat to sync purchases from the stores on retry attempts
        if (attempt > 1) {
          try {
            console.log('🔄 Force syncing purchases...');
            await Purchases.syncPurchases();
            console.log('✅ Purchases synced');
          } catch (syncError) {
            console.log('⚠️ Sync purchases failed:', syncError);
          }
        }

        try {
          const customerInfo = await Purchases.getCustomerInfo();

          // Debug: Log the complete customer info structure (only on first attempt to reduce noise)
          if (attempt === 1) {
            console.log('📋 Full CustomerInfo:', JSON.stringify(customerInfo, null, 2));
            console.log('📋 All entitlements:', customerInfo.entitlements);
            console.log('✅ Active entitlements:', customerInfo.entitlements.active);
            console.log('🛒 All purchases:', customerInfo.allPurchaseDates);
            console.log('🆔 Original App User ID:', customerInfo.originalAppUserId);
            console.log('🆔 Original Application Version:', customerInfo.originalApplicationVersion);
          }

          const isSubscribed = typeof customerInfo.entitlements.active['pro'] !== 'undefined';
          console.log(`🎯 Is subscribed (attempt ${attempt})?`, isSubscribed);

          if (isSubscribed) {
            console.log('✅ Setting subscription active in Redux');
            dispatch(setSuscripcionActiva(true));

            // Update Superwall user attributes
            await superwall.setUserAttributes({
              subscriptionStatus: 'active',
              subscriptionActivatedAt: new Date().toISOString(),
            });

            analytics().logEvent('subscription_activated_fallback', {
              placement: info.presentedByEventWithName || 'unknown',
              paywall: info.identifier,
              result: result.type,
              detectedOnAttempt: attempt,
              method: 'revenuecat_fallback',
            });

            console.log(`🎉 Subscription successfully activated on attempt ${attempt}!`);
            return true;
          } else {
            console.log(`❌ No active subscription found on attempt ${attempt}`);

            // Check if there are any purchases at all
            if (Object.keys(customerInfo.allPurchaseDates).length > 0) {
              console.log('📦 Found purchases but no active entitlements - might need processing time');
            } else {
              console.log('🔍 No purchases found at all');
            }

            return false;
          }
        } catch (error) {
          console.error(`💥 Error checking subscription status (attempt ${attempt}):`, error);
          return false;
        }
      };

      // Try immediate check first
      const immediateSuccess = await checkSubscriptionStatus(1);

      // If immediate check fails, try again with progressively longer delays
      if (!immediateSuccess) {
        console.log('⏰ Subscription not found immediately, retrying with delays...');

        // Attempt 2: Wait 3 seconds (allow for initial processing)
        setTimeout(async () => {
          const secondAttemptSuccess = await checkSubscriptionStatus(2);

          // Attempt 3: Wait 8 more seconds (total 11 seconds)
          if (!secondAttemptSuccess) {
            setTimeout(async () => {
              const thirdAttemptSuccess = await checkSubscriptionStatus(3);

              // Attempt 4: Wait 15 more seconds (total 26 seconds) - final attempt
              if (!thirdAttemptSuccess) {
                setTimeout(async () => {
                  const finalSuccess = await checkSubscriptionStatus(4);

                  if (!finalSuccess) {
                    console.log(
                      '⚠️ Subscription not detected after 4 attempts - user may need to restart app or contact support'
                    );

                    // Log this for analytics to track how often this happens
                    analytics().logEvent('subscription_detection_failed', {
                      placement: info.presentedByEventWithName || 'unknown',
                      paywall: info.identifier,
                      result: result.type,
                      totalAttempts: 4,
                      method: 'revenuecat_fallback_failed',
                    });
                  }
                }, 15000);
              }
            }, 8000);
          }
        }, 3000);
      }

      analytics().logEvent('paywall_dismissed', {
        placement: info.presentedByEventWithName || 'unknown',
        paywall: info.identifier,
        result: result.type,
        processing_method: result.type === 'purchased' || result.type === 'restored' ? 'immediate' : 'fallback',
      });
    },
  });

  const showPaywall = async (placement: string = 'default_paywall') => {
    console.log('🎯 showPaywall called with placement:', placement);
    try {
      console.log('📝 Registering placement with Superwall...');
      await registerPlacement({
        placement,
        feature() {
          // This callback is only called when user already has access to the feature
          // Do NOT set subscription status here - it should only be set based on actual purchases
          // TODO: CH-1: What is this? i dont think it works fine
          console.log('✅ Feature unlocked - user already has access');

          analytics().logEvent('feature_already_unlocked', {
            placement,
          });
        },
      });
      console.log('✅ Placement registered successfully');
    } catch (error) {
      console.error('❌ Error in showPaywall:', error);
      throw error;
    }
  };

  return {
    showPaywall,
    placementState,
  };
};
