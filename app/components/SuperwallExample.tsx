import React from 'react';
import { View, Button, Text } from 'react-native';
import { useSuperwallPaywall } from '../hooks/useSuperwallPaywall';

// Example component showing different ways to trigger Superwall paywalls
const SuperwallExample: React.FC = () => {
  const { showPaywall } = useSuperwallPaywall();

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18, marginBottom: 20 }}>Superwall Paywall Examples</Text>
      
      {/* Default paywall */}
      <Button 
        title="Show Default Paywall" 
        onPress={() => showPaywall('default_paywall')}
      />
      
      {/* Feature-specific paywalls */}
      <Button 
        title="Show Premium Feature Paywall" 
        onPress={() => showPaywall('premium_feature')}
      />
      
      {/* Onboarding paywall */}
      <Button 
        title="Show Onboarding Paywall" 
        onPress={() => showPaywall('onboarding_paywall')}
      />
      
      {/* Campaign trigger - this is set by default in Superwall */}
      <Button 
        title="Show Campaign Trigger" 
        onPress={() => showPaywall('campaign_trigger')}
      />
    </View>
  );
};

export default SuperwallExample;

/* 
Usage notes:
1. The placement IDs (e.g., 'default_paywall', 'premium_feature') should match 
   the placements configured in your Superwall dashboard.

2. You can configure different paywalls, rules, and A/B tests for each placement
   in the Superwall dashboard without updating your app code.

3. Common placement examples:
   - 'onboarding_paywall' - Show during onboarding flow
   - 'feature_locked' - When user tries to access premium feature
   - 'usage_limit_reached' - When user hits usage limits
   - 'settings_upgrade' - Upgrade button in settings
   
4. The 'campaign_trigger' placement is provided by default in Superwall and 
   shows an example paywall.
*/