import { combineReducers } from '@reduxjs/toolkit';
import appReducer from '../slices/appSlice';
import onboardingReducer from '../../store/slices/onboardingSlice';

const rootReducer = combineReducers({
  app: appReducer,
  onboarding: onboardingReducer,
});

export default rootReducer;

// Exportar el tipo RootState para usar en los selectores
export type RootState = ReturnType<typeof rootReducer>;
