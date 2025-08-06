import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { CompletionScreen as CompletionScreenType } from '../../types/onboarding.types';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { OnboardingBottomBar } from '../OnboardingBottomBar';

export const CompletionScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue, onBack, isIntroScreen }) => {
  const completionScreen = screen as CompletionScreenType;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate the checkmark circle
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  });

  return (
    <View style={styles.completionContainer}>
      <View style={styles.screenContent}>
        <View style={styles.completionContent}>
          <Animated.View
            style={[
              styles.completionCircle,
              {
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.checkmarkContainer,
                {
                  transform: [{ rotate: spin }],
                },
              ]}
            >
              <AntDesign name="check" size={40} color="#fff" />
            </Animated.View>
          </Animated.View>
          <Animated.View style={[styles.completionTextContainer, { opacity: fadeAnim }]}>
            <Text style={styles.completionTitle}>{completionScreen.title}</Text>
            {completionScreen.subtitle && <Text style={styles.completionSubtitle}>{completionScreen.subtitle}</Text>}
          </Animated.View>
        </View>
      </View>

      {/* Bottom Bar */}
      <OnboardingBottomBar
        onContinue={onContinue}
        isIntroScreen={isIntroScreen}
        continueText={completionScreen.buttonText}
        isLastScreen
      />
    </View>
  );
};

const styles = StyleSheet.create({
  completionContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenContent: {
    flex: 1,
  },
  completionContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  completionCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  checkmarkContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionTextContainer: {
    alignItems: 'center',
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  completionSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  continueButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
