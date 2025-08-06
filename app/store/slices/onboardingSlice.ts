import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OnboardingResponse } from '../../screens/OnboardingFlow/types/onboarding.types';

interface OnboardingState {
  responses: OnboardingResponse[];
  currentScreenIndex: number;
  isCompleted: boolean;
}

const initialState: OnboardingState = {
  responses: [],
  currentScreenIndex: 0,
  isCompleted: false,
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    addResponse: (state, action: PayloadAction<OnboardingResponse>) => {
      const existingIndex = state.responses.findIndex((response) => response.screenId === action.payload.screenId);

      if (existingIndex !== -1) {
        state.responses[existingIndex] = action.payload;
      } else {
        state.responses.push(action.payload);
      }
    },
    setCurrentScreen: (state, action: PayloadAction<number>) => {
      state.currentScreenIndex = action.payload;
    },
    completeOnboarding: (state) => {
      state.isCompleted = true;
    },
    resetOnboarding: (state) => {
      state.responses = [];
      state.currentScreenIndex = 0;
      state.isCompleted = false;
    },
  },
});

export const { addResponse, setCurrentScreen, completeOnboarding, resetOnboarding } = onboardingSlice.actions;

export default onboardingSlice.reducer;
