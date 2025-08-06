import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import { IntroScreen as IntroScreenType } from '../../types/onboarding.types';
import { ScreenComponentProps } from '../../types/onboarding.types';

// Import the animation file
const animationSource = require('../../../../../assets/animations/ai.json');

export const IntroScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue }) => {
  const introScreen = screen as IntroScreenType;

  return (
    <View style={styles.introContainer}>
      <View style={styles.introImageContainer}>
        <LottieView source={animationSource} autoPlay loop style={styles.introImage} />
      </View>
      <View style={styles.introTextContainer}>
        <Text style={styles.introTitle}>{introScreen.title}</Text>
        {introScreen.subtitle && <Text style={styles.introSubtitle}>{introScreen.subtitle}</Text>}
      </View>
      <TouchableOpacity style={styles.introButton} onPress={onContinue}>
        <Text style={styles.introButtonText}>{introScreen.buttonText}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  introContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingBottom: 40,
  },
  introImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxHeight: 400,
  },
  introImage: {
    width: '100%',
    height: '100%',
  },
  introTextContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  introTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  introSubtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  introButton: {
    backgroundColor: '#000',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  introButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
