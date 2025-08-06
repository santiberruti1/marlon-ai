import React from 'react';
import { View, Button, Text } from 'react-native';
import { useSuperwallPaywall } from '../hooks/useSuperwallPaywall';

/**
 * Test component to verify Superwall integration and types are working correctly
 * This can be temporarily added to any screen for testing
 */
const SuperwallTestComponent: React.FC = () => {
  const { showPaywall, placementState } = useSuperwallPaywall();

  const handleTestPaywall = async () => {
    console.log('Testing Superwall paywall...');
    await showPaywall('campaign_trigger'); // Default placement in Superwall
  };

  return (
    <View style={{ padding: 20, backgroundColor: '#f0f0f0', margin: 10, borderRadius: 8 }}>
      <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>
        Superwall Test Component
      </Text>
      
      <Text style={{ marginBottom: 10 }}>
        Current State: {placementState.status}
      </Text>
      
      {placementState.status === 'presented' && (
        <Text style={{ marginBottom: 10 }}>
          Paywall: {placementState.paywallInfo.name}
        </Text>
      )}
      
      {placementState.status === 'dismissed' && (
        <Text style={{ marginBottom: 10 }}>
          Result: {placementState.result.type}
        </Text>
      )}
      
      {placementState.status === 'error' && (
        <Text style={{ marginBottom: 10, color: 'red' }}>
          Error: {placementState.error}
        </Text>
      )}
      
      <Button 
        title="Test Paywall" 
        onPress={handleTestPaywall}
      />
      
      <Text style={{ fontSize: 12, color: 'gray', marginTop: 10 }}>
        Remove this component before production
      </Text>
    </View>
  );
};

export default SuperwallTestComponent;

/*
Usage: Add this to any screen temporarily for testing:

import SuperwallTestComponent from '@/app/components/SuperwallTestComponent';

// In your render method:
{__DEV__ && <SuperwallTestComponent />}
*/