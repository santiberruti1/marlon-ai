import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput, Keyboard, Image } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenComponentProps } from '../../types/onboarding.types';
import { OnboardingBottomBar } from '../OnboardingBottomBar';
import { Paises } from '../../../../types/general';
import { changeLanguage, languages } from '../../../../i18n';
import { analytics } from '@/app/services/analytics/mixpanel';
import { Events } from '@/app/services/analytics/events';

type QuestionScreenType = any;

// Mapping between countries and languages
const countryToLanguage: Record<Paises, string> = {
  [Paises.Argentina]: languages.español,
  [Paises.Bolivia]: languages.español,
  [Paises.Chile]: languages.español,
  [Paises.Colombia]: languages.español,
  [Paises.CostaRica]: languages.español,
  [Paises.Cuba]: languages.español,
  [Paises.Ecuador]: languages.español,
  [Paises.ElSalvador]: languages.español,
  [Paises.España]: languages.español,
  [Paises.Guatemala]: languages.español,
  [Paises.Honduras]: languages.español,
  [Paises.Mexico]: languages.español,
  [Paises.Nicaragua]: languages.español,
  [Paises.Panama]: languages.español,
  [Paises.Paraguay]: languages.español,
  [Paises.Peru]: languages.español,
  [Paises.RepublicaDominicana]: languages.español,
  [Paises.Uruguay]: languages.español,
  [Paises.Venezuela]: languages.español,
  [Paises.EstadosUnidos]: languages.ingles,
  [Paises.Canada]: languages.ingles,
  [Paises.Inglaterra]: languages.ingles,
  [Paises.Australia]: languages.ingles,
  [Paises.NuevaZelanda]: languages.ingles,
  [Paises.Irlanda]: languages.ingles,
  [Paises.Escocia]: languages.ingles,
  [Paises.Gales]: languages.ingles,
  [Paises.Sudafrica]: languages.ingles,
  [Paises.Jamaica]: languages.ingles,
  [Paises.Singapur]: languages.ingles,
  [Paises.Filipinas]: languages.ingles,
  [Paises.India]: languages.ingles,
};

export const QuestionScreen: React.FC<ScreenComponentProps> = ({
  screen,
  onContinue,
  onBack,
  selectedOptions = [],
  onOptionSelect,
  isIntroScreen,
}) => {
  const questionScreen = screen as QuestionScreenType;
  const [searchQuery, setSearchQuery] = useState('');

  // Reset search query when screen changes
  useEffect(() => {
    setSearchQuery('');
  }, [questionScreen.id]);

  const handleOptionPress = async (optionId: string) => {
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // If this is the country selection screen, update the language
    if (questionScreen.id === 'country') {
      // Extract the country name from the ID (format: "CountryName_index")
      const selectedCountry = optionId.split('_')[0] as Paises;
      const languageForCountry = countryToLanguage[selectedCountry];
      if (languageForCountry) {
        await changeLanguage(languageForCountry);
      }
    }

    const option = (questionScreen.options as any[]).find((opt: any) => opt.id === optionId);
    analytics.track(Events.Onboarding.OptionSelected, {
      screenId: questionScreen.id,
      optionId,
      optionLabel: option?.label ?? optionId,
      multi: !!questionScreen.multipleSelection,
    });

    onOptionSelect?.(optionId);
  };

  // Check if search query matches country or its aliases
  const matchesCountrySearch = (option: any, query: string): boolean => {
    const lowerQuery = query.toLowerCase();
    const lowerLabel = option.label.toLowerCase();

    // Direct label match
    if (lowerLabel.includes(lowerQuery)) {
      return true;
    }

    // Special case for United States - also match "america"
    // Extract country name from ID (format: "CountryName_index")
    const countryName = option.id.split('_')[0];
    if (countryName === Paises.EstadosUnidos && 'america'.includes(lowerQuery)) {
      return true;
    }

    // Check description if it exists
    if (option.description?.toLowerCase().includes(lowerQuery)) {
      return true;
    }

    return false;
  };

  const filteredOptions =
    questionScreen.id === 'country' && searchQuery
      ? (questionScreen.options as any[])
          .filter((option: any) => matchesCountrySearch(option, searchQuery))
          // Remove duplicates based on option.id
          .filter((option: any, index: number, self: any[]) => index === self.findIndex((o: any) => o.id === option.id))
      : (questionScreen.options as any[]);

  return (
    <View style={styles.container}>
      {/* Title Section */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{questionScreen.title}</Text>
        {questionScreen.subtitle && <Text style={styles.subtitle}>{questionScreen.subtitle}</Text>}
      </View>

      {/* Search Input - Only for country selection */}
      {questionScreen.id === 'country' && (
        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <Ionicons name="search" size={20} color="#6B7280" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder={questionScreen.search || ''}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#6B7280"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>
      )}

      {/* Options */}
      <ScrollView
        style={styles.optionsContainer}
        contentContainerStyle={styles.optionsContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredOptions.map((option: any) => (
          <TouchableOpacity
            key={option.id}
            style={[styles.optionButton, selectedOptions.includes(option.id) && styles.optionButtonSelected]}
            onPress={() => handleOptionPress(option.id)}
          >
            <View style={styles.optionContent}>
              {option.icon && (
                <View style={styles.optionIcon}>
                  <Text>{option.icon}</Text>
                </View>
              )}
              {option.image && (
                <View style={styles.optionImageContainer}>
                  <Image source={option.image} style={styles.optionImage} resizeMode="contain" />
                </View>
              )}
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionLabel}>{option.label}</Text>
                {option.description && <Text style={styles.optionDescription}>{option.description}</Text>}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom Bar */}
      <OnboardingBottomBar
        onContinue={onContinue}
        isDisabled={selectedOptions.length === 0}
        isIntroScreen={isIntroScreen}
      />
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
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  optionsContentContainer: {
    paddingTop: 20,
    paddingBottom: 20, // Extra space at the bottom for the last item
  },
  optionButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF5FF',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    marginRight: 12,
  },
  optionImageContainer: {
    marginRight: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionImage: {
    width: '100%',
    height: '100%',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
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
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
});
