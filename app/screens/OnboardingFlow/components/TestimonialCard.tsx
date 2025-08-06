import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { StarRating } from './StarRating';

interface TestimonialCardProps {
  testimonial: {
    name: string;
    avatar: any;
    rating: number;
    comment: string;
  };
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
  return (
    <View style={styles.testimonialCard}>
      <View style={styles.testimonialHeader}>
        <Image source={testimonial.avatar} style={styles.testimonialAvatar} />
        <View style={styles.testimonialHeaderText}>
          <View style={styles.testimonialNameRow}>
            <Text style={styles.testimonialName}>{testimonial.name}</Text>
            <StarRating rating={testimonial.rating} small />
          </View>
        </View>
      </View>
      <Text style={styles.testimonialComment}>{testimonial.comment}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  testimonialCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  testimonialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  testimonialAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  testimonialHeaderText: {
    flex: 1,
  },
  testimonialNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  testimonialName: {
    fontSize: 16,
    fontWeight: '600',
  },
  testimonialComment: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
});
