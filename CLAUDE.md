# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Marlon AI is a React Native application built with Expo SDK 53 that provides AI-powered chat and conversation features. The app uses TypeScript, Redux Toolkit for state management, and integrates with OpenAI for AI functionality and RevenueCat/Superwall for monetization.

## Essential Commands

### Development

```bash
npm start                    # Start development server with dev client
npm run ios                 # Run on iOS simulator
npm run android             # Run on Android emulator
npm run web                 # Run on web browser
```

### Testing & Quality

```bash
npm test                    # Run Jest tests with watch mode
npm run lint                # Run Expo lint to check code quality
```

### Building

```bash
# iOS Build Process
npx expo prebuild --platform ios --clean      # Prepare iOS native project
eas build --platform ios --local              # Build iOS app locally
eas build --profile development --platform ios --local  # Development build

# Android Build Process
npx expo prebuild --platform android --clean   # Prepare Android native project
eas build --platform android --local          # Build Android app locally
eas build --profile development --platform android --local  # Development build

# Submission
eas submit                                    # Submit to App Store/Play Store
```

## Architecture & Code Organization

### File Structure

- `/app` - Main application code using Expo Router file-based navigation
  - `_layout.tsx` - Root layout with Firebase Analytics tracking
  - `index.tsx` - App entry with providers (Redux, React Query, Toast)
  - `/screens` - Feature-based screen organization
  - `/components` - Reusable UI components
  - `/redux` - State management with Redux Toolkit slices
  - `/services` - External integrations (OpenAI, Firebase, Feature Flags)
  - `/hooks` - Custom React hooks
  - `/i18n` - Internationalization files (Spanish/English)

### Key Architectural Patterns

1. **State Management**: Redux Toolkit with feature-based slices

   - `appSlice` - Global app state and subscription status
   - `onboardingSlice` - Onboarding flow state
   - Global actions in `/redux/actions.ts`

2. **Navigation**: Expo Router with conditional rendering based on subscription status

   - Stack navigation with hidden headers
   - Screen tracking via Firebase Analytics

3. **Service Layer**: Centralized service modules

   - OpenAI integration with offline support
   - Feature flags service for A/B testing
   - Firebase Analytics and Remote Config

4. **Component Patterns**:
   - Feature-based screen components
   - Shared UI components with consistent styling
   - Custom hooks for business logic

### Important Implementation Details

- **TypeScript**: Strict mode enabled with comprehensive type definitions
- **Path Aliases**: Use `@/` for absolute imports from `/app` directory
- **Responsive Design**: Uses `react-native-size-matters` for scaling
- **Animations**: Lottie for complex animations, Reanimated for gestures
- **Monetization**: RevenueCat for purchases, Superwall for paywalls
- **Analytics**: Firebase Analytics with custom event tracking

### Version Management

When releasing new versions:

1. Update version in both `app.json` and `package.json`
2. Run prebuild to update native files
3. Build with appropriate EAS profile
4. Move builds to `./builds` folder
5. Submit via EAS CLI

### Environment Configuration

- Uses Expo Dev Client (not Expo Go)
- Environment variables for API keys (e.g., EXPO_PUBLIC_SUPERWALL_API_KEY)
- Firebase configuration in `google-services.json` and `GoogleService-Info.plist`
- EAS build profiles defined in `eas.json`
