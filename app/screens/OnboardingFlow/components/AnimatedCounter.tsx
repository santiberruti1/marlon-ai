import React, { useState, useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Animated } from 'react-native';

interface AnimatedCounterProps {
  progress: Animated.Value;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ progress }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const listenerId = progress.addListener(({ value }) => {
      setDisplayValue(Math.round(value));
    });

    return () => {
      progress.removeListener(listenerId);
    };
  }, [progress]);

  return <Text style={styles.loadingPercentage}>{displayValue}%</Text>;
};

const styles = StyleSheet.create({
  loadingPercentage: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});
