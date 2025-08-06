import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import i18n from '../../../i18n';
interface OnboardingBottomBarProps {
  onContinue: () => void;
  isDisabled?: boolean;
  isLastScreen?: boolean;
  continueText?: string;
  isIntroScreen?: boolean;
}

export const OnboardingBottomBar: React.FC<OnboardingBottomBarProps> = ({
  onContinue,
  isDisabled = false,
  isLastScreen = false,
  continueText = i18n.t('onboarding.bottomBar.continue'),
  isIntroScreen = false,
}) => {
  const handleContinue = () => {
    if (!isIntroScreen) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onContinue();
  };

  return (
    <View style={styles.bottomContainer}>
      <TouchableOpacity
        style={[
          styles.continueButton,
          isDisabled && styles.continueButtonDisabled,
          // isLastScreen && styles.lastScreenButton,
        ]}
        onPress={handleContinue}
        disabled={isDisabled}
      >
        <Text
          style={[
            styles.continueButtonText,
            isDisabled && styles.continueButtonTextDisabled,
            // isLastScreen && styles.lastScreenButtonText,
          ]}
        >
          {continueText}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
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
  continueButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  continueButtonTextDisabled: {
    color: '#A1A1AA',
  },
  lastScreenButton: {
    backgroundColor: '#10B981',
  },
  lastScreenButtonText: {
    color: '#fff',
  },
});
