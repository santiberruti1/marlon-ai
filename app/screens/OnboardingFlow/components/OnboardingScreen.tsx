import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { analytics } from '@/app/services/analytics/mixpanel';
import { Events } from '@/app/services/analytics/events';

interface OnboardingScreenProps {
  config: any;
  onComplete: (responses: any[]) => void;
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

  React.useEffect(() => {
    if (!currentScreen) return;
    analytics.track(Events.Onboarding.ScreenViewed, {
      screenId: currentScreen.id,
      screenType: currentScreen.type,
      index: currentScreenIndex,
      progress,
    });
  }, [currentScreenIndex, currentScreen?.id]);

  const renderCurrentScreen = () => {
    if (!currentScreen) {
      console.warn('No screen found for index:', currentScreenIndex);
      return null;
    }

    const commonProps = {
      screen: currentScreen,
      onContinue: () => {
        const newResponses = handleContinue();
        analytics.track(Events.Onboarding.Continue, {
          screenId: currentScreen.id,
          screenType: currentScreen.type,
          index: currentScreenIndex,
        });
        if (newResponses && currentScreenIndex === config.screens.length - 1) {
          onComplete(newResponses);
        }
      },
      onBack: () => {
        analytics.track(Events.Onboarding.Back, {
          screenId: currentScreen.id,
          screenType: currentScreen.type,
          index: currentScreenIndex,
        });
        handleBack();
      },
      progress,
      isIntroScreen: currentScreen.type === 'intro',
    };

    switch (currentScreen.type) {
      case 'intro':
        return <IntroScreen {...(commonProps as any)} />;
      case 'question':
        return (
          <QuestionScreen
            {...(commonProps as any)}
            selectedOptions={selectedOptions}
            onOptionSelect={handleOptionSelect}
          />
        );
      case 'demo':
        return <DemoScreen {...(commonProps as any)} />;
      case 'review':
        return <ReviewScreen {...(commonProps as any)} />;
      case 'completion':
        return <CompletionScreen {...(commonProps as any)} />;
      case 'loading':
        return <LoadingScreen {...(commonProps as any)} responses={responses} />;
      case 'stats':
        return <StatsScreen {...(commonProps as any)} />;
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
