import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SkillMetric } from '../types/onboarding.types';

interface SkillBarProps {
  metric: SkillMetric;
  delay: number;
  isVisible: boolean;
}

export const SkillBar: React.FC<SkillBarProps> = ({ metric, delay, isVisible }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isVisible) {
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(progressAnim, {
            toValue: metric.value,
            duration: 800,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
        ]),
      ]).start();
    }
  }, [isVisible]);

  useEffect(() => {
    const listenerId = progressAnim.addListener(({ value }) => {
      setDisplayValue(Math.round(value));
    });
    return () => {
      progressAnim.removeListener(listenerId);
    };
  }, [progressAnim]);

  return (
    <Animated.View style={[styles.skillBarContainer, { opacity: opacityAnim }]}>
      <View style={styles.skillLabelContainer}>
        {metric.icon && <Text style={styles.skillIcon}>{metric.icon}</Text>}
        <Text style={styles.skillLabel}>{metric.label}</Text>
      </View>
      <View style={styles.skillBarBackground}>
        <Animated.View
          style={[
            styles.skillBarFill,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <Text style={styles.skillValue}>{displayValue}%</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  skillBarContainer: {
    marginBottom: 20,
  },
  skillLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  skillIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  skillLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  skillBarBackground: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  skillBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  skillValue: {
    position: 'absolute',
    right: 0,
    top: 0,
    fontSize: 14,
    fontWeight: '500',
  },
});
