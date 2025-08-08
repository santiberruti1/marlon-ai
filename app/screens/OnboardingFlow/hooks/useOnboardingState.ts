import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { OnboardingScreen, OnboardingResponse, QuestionScreen } from '../../../types/onboarding';
import { addResponse, setCurrentScreen, completeOnboarding } from '../../../redux/slices/onboardingSlice';
import { RootState } from '../../../redux/store/rootReducer';
import { analytics } from '@/app/services/analytics/mixpanel';
import { Events } from '@/app/services/analytics/events';

export const useOnboardingState = (screens: OnboardingScreen[]) => {
  const dispatch = useDispatch();
  const currentScreenIndex = useSelector((state: RootState) => state.onboarding.currentScreenIndex);
  const responses = useSelector((state: RootState) => state.onboarding.responses);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const handleOptionSelect = useCallback(
    (optionId: string) => {
      const currentScreen = screens[currentScreenIndex];

      if (currentScreen.type === 'question') {
        const questionScreen = currentScreen as QuestionScreen;
        if (questionScreen.multipleSelection) {
          setSelectedOptions((prev) =>
            prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
          );
        } else {
          setSelectedOptions([optionId]);
        }
      }
    },
    [currentScreenIndex, screens]
  );

  const handleContinue = useCallback(() => {
    const currentScreen = screens[currentScreenIndex];
    let updatedResponses = [...responses];

    if (currentScreen.type === 'question') {
      const questionScreen = currentScreen as QuestionScreen;
      if (selectedOptions.length > 0) {
        // Obtener los labels de las opciones seleccionadas
        const selectedLabels = selectedOptions.map((optionId) => {
          const option = questionScreen.options.find((opt) => opt.id === optionId);
          return option?.label || optionId;
        });

        const newResponse: OnboardingResponse = {
          screenId: currentScreen.id,
          selectedOptionId: questionScreen.multipleSelection ? selectedOptions : selectedOptions[0],
          selectedOptionLabel: questionScreen.multipleSelection ? selectedLabels : selectedLabels[0],
          questionTitle: currentScreen.title,
        };
        console.log('Adding response:', newResponse); // Debug log
        dispatch(addResponse(newResponse));
        updatedResponses = [...responses, newResponse];
        analytics.track(Events.Onboarding.ResponseAdded, newResponse as any);
      }
    }

    if (currentScreenIndex < screens.length - 1) {
      dispatch(setCurrentScreen(currentScreenIndex + 1));
      analytics.track(Events.Onboarding.NextScreen, {
        fromIndex: currentScreenIndex,
        toIndex: currentScreenIndex + 1,
      });
      setSelectedOptions([]);
    } else {
      dispatch(completeOnboarding());
      analytics.track(Events.Onboarding.MarkedCompleted);
    }

    return updatedResponses;
  }, [currentScreenIndex, screens, selectedOptions, dispatch, responses]);

  const handleBack = useCallback(() => {
    if (currentScreenIndex > 0) {
      dispatch(setCurrentScreen(currentScreenIndex - 1));
      analytics.track(Events.Onboarding.PreviousScreen, {
        fromIndex: currentScreenIndex,
        toIndex: currentScreenIndex - 1,
      });

      // Recuperar las opciones seleccionadas anteriormente
      const previousScreen = screens[currentScreenIndex - 1];
      const previousResponse = responses.find((response) => response.screenId === previousScreen.id);

      if (previousResponse) {
        setSelectedOptions(
          Array.isArray(previousResponse.selectedOptionId)
            ? previousResponse.selectedOptionId
            : [previousResponse.selectedOptionId]
        );
      } else {
        setSelectedOptions([]);
      }
    }
  }, [currentScreenIndex, screens, responses, dispatch]);

  return {
    currentScreenIndex,
    responses,
    selectedOptions,
    handleOptionSelect,
    handleContinue,
    handleBack,
  };
};
