import { usePlacement, useSuperwall } from 'expo-superwall';
import { useDispatch } from 'react-redux';
import { setSuscripcionActiva } from '@/app/redux/slices/appSlice';

export const useSuperwallPaywall = () => {
  const dispatch = useDispatch();
  const superwall = useSuperwall();

  const { registerPlacement, state: placementState } = usePlacement({
    onError: (err) => {
      console.error('Paywall Error:', err);
    },
    onPresent: (info) => {
      console.log('Paywall Presented:', info);
    },
    onDismiss: async (info, result) => {
      console.log('🚪 Paywall Dismissed:', info, 'Result:', result);

      // Handle purchase/restore success
      if (result.type === 'purchased' || result.type === 'restored') {
        console.log(`✅ ${result.type === 'purchased' ? 'Purchase' : 'Restore'} successful!`);
        dispatch(setSuscripcionActiva(true));
      }
    },
  });

  const showPaywall = async (placementId: string) => {
    try {
      console.log(`🎯 Attempting to show paywall for placement: ${placementId}`);
      await registerPlacement({
        placement: placementId,
        feature() {
          console.log('✅ Feature unlocked - user already has access');
        },
      });
      console.log(`✅ Paywall placement registered: ${placementId}`);
    } catch (error) {
      console.error(`❌ Error showing paywall for placement ${placementId}:`, error);
      throw error;
    }
  };

  return {
    showPaywall,
    placementState,
  };
};
