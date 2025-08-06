import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StarRatingProps {
  rating: number;
  small?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, small = false }) => {
  return (
    <View style={[styles.starContainer, small && styles.starContainerSmall]}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Text key={star} style={[styles.starIcon, small && styles.starIconSmall]}>
          ⭐️
        </Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
  },
  starContainerSmall: {
    marginVertical: 0,
    marginLeft: 8,
  },
  starIcon: {
    fontSize: 32,
    marginHorizontal: 4,
  },
  starIconSmall: {
    fontSize: 14,
    marginHorizontal: 1,
  },
});
