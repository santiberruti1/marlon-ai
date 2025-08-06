import { useRef, useEffect } from 'react';
import { Animated, Easing } from 'react-native';
import { OnboardingScreen } from '../types/onboarding.types';

export const useOnboardingAnimations = (currentScreen: OnboardingScreen) => {
  const mainProgress = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const circleScale = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (currentScreen.type === 'completion') {
      // Reset and start completion animations
      circleScale.setValue(0);
      checkmarkScale.setValue(0);
      spinValue.setValue(0);
      titleOpacity.setValue(0);

      Animated.sequence([
        Animated.timing(circleScale, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(checkmarkScale, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(spinValue, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (currentScreen.type === 'loading') {
      // Reset and start loading animations
      mainProgress.setValue(0);
      titleOpacity.setValue(0);

      Animated.sequence([
        Animated.parallel([
          Animated.timing(titleOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(mainProgress, {
            toValue: 100,
            duration: 3000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ]),
      ]).start();
    }
  }, [currentScreen.type]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return {
    mainProgress,
    titleOpacity,
    circleScale,
    checkmarkScale,
    spin,
  };
};
