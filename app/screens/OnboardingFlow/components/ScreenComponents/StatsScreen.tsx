import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import LottieView from 'lottie-react-native';
import { StatsScreen as StatsScreenType } from '../../types/onboarding.types';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { OnboardingBottomBar } from '../OnboardingBottomBar';

const { width } = Dimensions.get('window');
const GRAPH_PADDING = 40;
const GRAPH_WIDTH = width - GRAPH_PADDING * 2;
const GRAPH_HEIGHT = 180;

export const StatsScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue, isIntroScreen }) => {
  const statsScreen = screen as StatsScreenType;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{screen.title}</Text>

        <View style={styles.graphContainer}>
          <LottieView
            source={require('../../../../../assets/animations/chart2.json')}
            autoPlay
            loop={false}
            style={styles.animation}
          />
        </View>

        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>{screen.subtitle}</Text>
        </View>
      </View>

      {/* Bottom Bar */}
      <OnboardingBottomBar onContinue={onContinue} isIntroScreen={isIntroScreen} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  graphContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    height: GRAPH_HEIGHT,
  },
  animation: {
    width: GRAPH_WIDTH,
    height: GRAPH_HEIGHT,
  },
  statsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
  },
  statsText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#1F2937',
    textAlign: 'center',
    fontWeight: '600',
  },
});
