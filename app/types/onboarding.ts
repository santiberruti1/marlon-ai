export interface OnboardingOption {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  image?: any; // React Native Image source type
}

export type OnboardingScreenType = 'intro' | 'review' | 'question' | 'loading' | 'completion' | 'demo';

export interface BaseScreen {
  id: string;
  type: OnboardingScreenType;
  title: string;
  subtitle: string;
  buttonText: string;
}

export interface IntroScreen extends BaseScreen {
  type: 'intro';
  image: any;
}

export interface ReviewScreen extends BaseScreen {
  type: 'review';
  testimonials: {
    id: string;
    name: string;
    rating: number;
    comment: string;
    avatar: any;
  }[];
}

export interface QuestionScreen extends BaseScreen {
  type: 'question';
  multipleSelection?: boolean;
  options: OnboardingOption[];
}

export interface LoadingScreen extends BaseScreen {
  type: 'loading';
  metrics: SkillMetric[];
}

export interface CompletionScreen extends BaseScreen {
  type: 'completion';
}

export interface DemoScreen extends BaseScreen {
  type: 'demo';
  images: any[];
}

export interface SkillMetric {
  label: string;
  value: number;
  icon: string;
}

export type OnboardingScreen =
  | IntroScreen
  | ReviewScreen
  | QuestionScreen
  | LoadingScreen
  | CompletionScreen
  | DemoScreen;

export interface OnboardingConfig {
  screens: OnboardingScreen[];
}

export interface OnboardingResponse {
  screenId: string;
  selectedOptionId: string | string[];
  selectedOptionLabel: string | string[];
  questionTitle: string;
}

export interface OnboardingState {
  currentScreenIndex: number;
  responses: OnboardingResponse[];
}
