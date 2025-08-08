import { usePlacement, useSuperwall } from 'expo-superwall';
import { useDispatch } from 'react-redux';
import { setSuscripcionActiva } from '@/app/redux/slices/appSlice';
import { analytics } from '@/app/services/analytics/mixpanel';
import { Events } from '@/app/services/analytics/events';

export const useSuperwallPaywall = () => {
  const dispatch = useDispatch();
  const superwall = useSuperwall();

  const { registerPlacement, state: placementState } = usePlacement({
    onError: (err) => {
      console.error('Paywall Error:', err);
      analytics.track(Events.Paywall.Error, { message: String(err) });
    },
    onPresent: () => {
      console.log('Paywall Presented');
      analytics.track(Events.Paywall.Shown);
    },
    onDismiss: async (_info, result) => {
      console.log('🚪 Paywall Dismissed:', result);
      analytics.track(Events.Paywall.Dismissed, {
        resultType: result?.type ?? 'unknown',
      });

      // Handle purchase/restore success
      if (result.type === 'purchased' || result.type === 'restored') {
        console.log(`✅ ${result.type === 'purchased' ? 'Purchase' : 'Restore'} successful!`);
        dispatch(setSuscripcionActiva(true));
        analytics.setUserProperties({ subscribed: true, subscriptionEvent: result.type });
        analytics.registerSuperProperties({ subscribed: true });
        analytics.track(Events.Paywall.SubscriptionActivated, { source: 'paywall', resultType: result.type });
        analytics.flush();
      }
    },
  });

  const showPaywall = async (placementId: string) => {
    try {
      console.log(`🎯 Attempting to show paywall for placement: ${placementId}`);
      analytics.track(Events.Paywall.Triggered, { placement: placementId });
      await registerPlacement({
        placement: placementId,
        feature() {
          console.log('✅ Feature unlocked - user already has access');
          analytics.track(Events.Paywall.BypassedSubscribed, { placement: placementId });
        },
      });
      console.log(`✅ Paywall placement registered: ${placementId}`);
    } catch (error) {
      console.error(`❌ Error showing paywall for placement ${placementId}:`, error);
      analytics.track(Events.Paywall.ShowFailed, { placement: placementId, message: String(error) });
      throw error;
    }
  };

  return {
    showPaywall,
    placementState,
  };
};
