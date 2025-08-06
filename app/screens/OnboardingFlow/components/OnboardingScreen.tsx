import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingConfig, OnboardingResponse } from '../types/onboarding.types';
import { useOnboardingState } from '../hooks/useOnboardingState';
import { useOnboardingAnimations } from '../hooks/useOnboardingAnimations';
import { IntroScreen } from './ScreenComponents/IntroScreen';
import { QuestionScreen } from './ScreenComponents/QuestionScreen';
import { CompletionScreen } from './ScreenComponents/CompletionScreen';
import { LoadingScreen } from './ScreenComponents/LoadingScreen';
import { DemoScreen } from './ScreenComponents/DemoScreen';
import { ReviewScreen } from './ScreenComponents/ReviewScreen';
import { StatsScreen } from './ScreenComponents/StatsScreen';
import { OnboardingHeader } from './OnboardingHeader';

interface OnboardingScreenProps {
  config: OnboardingConfig;
  onComplete: (responses: OnboardingResponse[]) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ config, onComplete }) => {
  const insets = useSafeAreaInsets();
  const { currentScreenIndex, responses, selectedOptions, handleOptionSelect, handleBack, handleContinue } =
    useOnboardingState(config.screens);

  const currentScreen = config.screens[currentScreenIndex];
  const { mainProgress, titleOpacity, circleScale, checkmarkScale, spin } = useOnboardingAnimations(currentScreen);

  // Calculate progress based on current screen index and total screens
  // Only show 100% on the very last screen
  const progress =
    currentScreenIndex === config.screens.length - 1 ? 100 : (currentScreenIndex / (config.screens.length - 1)) * 100;

  const renderCurrentScreen = () => {
    if (!currentScreen) {
      console.warn('No screen found for index:', currentScreenIndex);
      return null;
    }

    const commonProps = {
      screen: currentScreen,
      onContinue: () => {
        const newResponses = handleContinue();
        if (newResponses && currentScreenIndex === config.screens.length - 1) {
          onComplete(newResponses);
        }
      },
      onBack: handleBack,
      progress,
      isIntroScreen: currentScreen.type === 'intro',
    };

    switch (currentScreen.type) {
      case 'intro':
        return <IntroScreen {...commonProps} />;
      case 'question':
        return (
          <QuestionScreen {...commonProps} selectedOptions={selectedOptions} onOptionSelect={handleOptionSelect} />
        );
      case 'demo':
        return <DemoScreen {...commonProps} />;
      case 'review':
        return <ReviewScreen {...commonProps} />;
      case 'completion':
        return <CompletionScreen {...commonProps} />;
      case 'loading':
        return <LoadingScreen {...commonProps} responses={responses} />;
      case 'stats':
        return <StatsScreen {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {currentScreen.type !== 'intro' && <OnboardingHeader onBack={handleBack} progress={progress} />}
      {renderCurrentScreen()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
