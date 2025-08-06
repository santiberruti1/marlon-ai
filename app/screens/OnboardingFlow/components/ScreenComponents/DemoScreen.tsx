import React, { useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { DemoScreen as DemoScreenType } from '../../types/onboarding.types';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { OnboardingBottomBar } from '../OnboardingBottomBar';

const { width } = Dimensions.get('window');

export const DemoScreen: React.FC<ScreenComponentProps> = ({ screen, onContinue, isIntroScreen }) => {
  const demoScreen = screen as DemoScreenType;
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / width);
    setCurrentImageIndex(index);
  };

  const renderDot = (index: number) => (
    <View
      key={index}
      style={[
        styles.dot,
        {
          backgroundColor: currentImageIndex === index ? '#3B82F6' : '#E5E7EB',
        },
      ]}
    />
  );

  return (
    <View style={styles.container}>
      {/* <View style={styles.titleContainer}>
        <Text style={styles.title}>{demoScreen.title}</Text>
        {demoScreen.subtitle && <Text style={styles.subtitle}>{demoScreen.subtitle}</Text>}
      </View> */}

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.carouselContainer}
        contentContainerStyle={{ alignItems: 'center' }}
      >
        {demoScreen.images.map((image, index) => (
          <View key={index} style={styles.carouselItem}>
            <View style={styles.textContainer}>
              <Text style={styles.imageTitle}>{demoScreen.titles?.[index] || demoScreen.title}</Text>
              {(demoScreen.subtitles?.[index] || demoScreen.subtitle) && (
                <Text style={styles.imageSubtitle}>{demoScreen.subtitles?.[index] || demoScreen.subtitle}</Text>
              )}
            </View>
            <View style={styles.imageContainer}>
              <Image source={image} style={styles.demoImage} resizeMode="contain" />
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.dotsContainer}>{demoScreen.images.map((_, index) => renderDot(index))}</View>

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
  titleContainer: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  carouselContainer: {
    flex: 1,
  },
  carouselItem: {
    width,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    paddingTop: 20,
    alignItems: 'center',
  },
  imageTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  imageSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  demoImage: {
    width: width * 1.5,
    height: '100%',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});
