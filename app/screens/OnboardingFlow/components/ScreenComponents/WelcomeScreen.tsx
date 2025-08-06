import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { OnboardingBottomBar } from '../OnboardingBottomBar';

export const WelcomeScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue, onBack, isIntroScreen }) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{screen.title}</Text>
        {screen.subtitle && <Text style={styles.subtitle}>{screen.subtitle}</Text>}
      </View>

      {/* Bottom Bar */}
      <OnboardingBottomBar onContinue={onContinue} isIntroScreen={isIntroScreen} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
});
