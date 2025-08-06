import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import * as StoreReview from 'expo-store-review';
import { ReviewScreen as ReviewScreenType } from '@/app/types/onboarding';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { TestimonialCard } from '../TestimonialCard';
import { OnboardingBottomBar } from '../OnboardingBottomBar';
import { keys, getData, storeData } from '@/app/utils/asyncStorage';
import i18n from '@/app/i18n';

const handleReview = async () => {
  // Check if we already showed the review
  const reviewShown = await getData(keys.reviewShown);
  if (reviewShown === 'true') {
    return true;
  }

  const isAvailable = await StoreReview.isAvailableAsync();
  if (isAvailable) {
    // Add 3 second delay before showing the review modal
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await StoreReview.requestReview();
    // Add an additional delay to ensure the modal is visible
    await new Promise((resolve) => setTimeout(resolve, 1000));
    // Save that we showed the review
    await storeData(keys.reviewShown, 'true');
    return true;
  }
  await new Promise((resolve) => setTimeout(resolve, 4000));
  return true;
};

export const ReviewScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue, isIntroScreen }) => {
  const reviewScreen = screen as ReviewScreenType;
  const [isReviewShown, setIsReviewShown] = useState(false);

  useEffect(() => {
    const showReview = async () => {
      await handleReview();
      setIsReviewShown(true);
    };
    showReview();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.reviewScrollContainer} contentContainerStyle={styles.reviewContentContainer}>
        <Text style={styles.reviewTitle}>{reviewScreen.title}</Text>
        <View style={styles.starsContainer}>
          <LottieView
            source={require('../../../../../assets/animations/stars.json')}
            autoPlay
            loop={false}
            style={styles.starsAnimation}
          />
        </View>
        {reviewScreen.subtitle && <Text style={styles.reviewSubtitle}>{reviewScreen.subtitle}</Text>}

        <View style={styles.usersContainer}>
          <Image source={require('../../../../../assets/images/reviews/user1.png')} style={styles.userAvatar} />
          <Image source={require('../../../../../assets/images/reviews/user2.png')} style={styles.userAvatar} />
          <Image source={require('../../../../../assets/images/reviews/user3.png')} style={styles.userAvatar} />
          <Text style={styles.usersCount}>{i18n.t('onboarding.review.usersCount')}</Text>
        </View>

        <View style={styles.testimonialsList}>
          {reviewScreen.testimonials.map((testimonial: any, index: number) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <OnboardingBottomBar onContinue={onContinue} isIntroScreen={isIntroScreen} isDisabled={!isReviewShown} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  reviewScrollContainer: {
    flex: 1,
  },
  reviewContentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  reviewTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  starsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  starsAnimation: {
    width: 200,
    height: 100,
  },
  reviewSubtitle: {
    fontSize: 24,
    textAlign: 'center',
    marginVertical: 20,
    color: '#1F2937',
  },
  usersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginHorizontal: -8,
  },
  usersCount: {
    marginLeft: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  testimonialsList: {
    marginTop: 20,
  },
});
