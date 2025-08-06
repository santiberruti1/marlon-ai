import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
  spaced?: boolean;
  paddingTop?: boolean;
  header?: boolean;
}

const SpacedContainer: React.FC<Props> = ({ children, spaced = false, paddingTop = true, header = false }) => {
  const insets = useSafeAreaInsets();

  const calculatePaddingTop = () => {
    let padding = 0;
    if (paddingTop) padding += insets.top;
    if (header) padding += 50;

    return padding;
  };

  return (
    <View style={[styles.externalContainer, { paddingTop: calculatePaddingTop() }]}>
      <ScrollView style={[styles.container, spaced && styles.spaced]}>{children}</ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  externalContainer: {
    flex: 1,
    backgroundColor: '#FAFBFF',
  },
  container: {
    padding: 0,
  },
  spaced: {
    padding: 16,
  },
});

export default SpacedContainer;
