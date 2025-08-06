import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LoadingScreen as LoadingScreenType } from '../../types/onboarding.types';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { AnimatedCounter } from '../AnimatedCounter';
import { SkillBar } from '../SkillBar';
import { useGetLoadingData } from '../../../../hooks/useApi';
import { OnboardingMetrics, METRIC_ICONS } from '../../../../services/openai/getLoadingData';
import { OnboardingBottomBar } from '../OnboardingBottomBar';
import { OnboardingResponse } from '../../../../types/onboarding';

export const LoadingScreen: React.FC<ScreenComponentProps & { responses: OnboardingResponse[] }> = ({
  screen,
  onContinue,
  isIntroScreen,
  responses,
}) => {
  const loadingScreen = screen as LoadingScreenType;
  const [showSkillBars, setShowSkillBars] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const mainProgressAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const { data: metrics } = useGetLoadingData(responses);

  useEffect(() => {
    let isMounted = true;
    const MIN_LOAD_TIME = 3000; // 3 seconds minimum

    const startProgress = () => {
      let currentValue = 0;
      const fastSpeed = 15; // ms per tick
      const fastIncrement = 0.5; // 0.5% per tick
      const slowSpeed = 500; // ms per tick after 90%

      const fastInterval = setInterval(() => {
        if (!isMounted) return;
        progressAnim.stopAnimation((v) => {
          currentValue = v;
          if (currentValue >= 90) {
            clearInterval(fastInterval);
            // Start slow ticking
            const slowInterval = setInterval(() => {
              if (!isMounted) return;
              progressAnim.stopAnimation((v) => {
                currentValue = v;
                if (currentValue < 95) {
                  progressAnim.setValue(currentValue + 0.2); // slow crawl up to 95%
                }
              });
            }, slowSpeed);
            intervalRef.current = slowInterval;
          } else {
            progressAnim.setValue(currentValue + fastIncrement);
          }
        });
      }, fastSpeed);

      intervalRef.current = fastInterval;
    };

    startProgress();

    return () => {
      isMounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const MIN_LOAD_TIME = 3000; // 3 seconds minimum

    if (!metrics) return; // wait until real data is ready

    const timer = setTimeout(() => {
      if (!isMounted) return;

      progressAnim.stopAnimation((currentValue) => {
        // If still under 95%, jump smoothly to 95%
        if (currentValue < 95) {
          Animated.timing(progressAnim, {
            toValue: 95,
            duration: 500,
            useNativeDriver: false,
          }).start(() => {
            // After reaching 95%, show skill bars
            setShowSkillBars(true);

            // Now fake animate from 95 → 100%
            Animated.timing(progressAnim, {
              toValue: 100,
              duration: 1500,
              useNativeDriver: false,
            }).start(() => {
              Animated.timing(mainProgressAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: false,
              }).start();
            });
          });
        } else {
          // If already past 95%, immediately show skill bars
          setShowSkillBars(true);
          Animated.timing(progressAnim, {
            toValue: 100,
            duration: 1500,
            useNativeDriver: false,
          }).start(() => {
            Animated.timing(mainProgressAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: false,
            }).start();
          });
        }
      });
    }, MIN_LOAD_TIME); // Make sure minimum 3s have passed

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [metrics]);

  return (
    <View style={styles.loadingContainer}>
      <View style={styles.screenContent}>
        <View style={styles.loadingContent}>
          <AnimatedCounter progress={progressAnim} />
          <Text style={styles.loadingTitle}>{loadingScreen.title}</Text>
          {loadingScreen.subtitle && <Text style={styles.loadingSubtitle}>{loadingScreen.subtitle}</Text>}
          <View style={styles.mainProgressContainer}>
            <Animated.View
              style={[
                styles.mainProgressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.metricsContainer}>
          {loadingScreen.metrics.map((loadingMetric: { label: string; icon: string; key: string }, index: number) => (
            <SkillBar
              key={loadingMetric.key}
              metric={{
                label: loadingMetric.label,
                value: metrics?.[loadingMetric.key as keyof OnboardingMetrics] || 0,
                icon: loadingMetric.icon,
              }}
              delay={index * 200}
              isVisible={showSkillBars}
            />
          ))}
        </View>
      </View>

      {/* Bottom Bar */}
      <OnboardingBottomBar onContinue={onContinue} isDisabled={!showSkillBars} isIntroScreen={isIntroScreen} />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fff',
    display: 'flex',
    flexDirection: 'column',
  },
  screenContent: {
    flex: 1,
  },
  loadingContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 30,
  },
  mainProgressContainer: {
    width: '100%',
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  mainProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  metricsContainer: {
    paddingHorizontal: 20,
    marginTop: 40,
  },
});
