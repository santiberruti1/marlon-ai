export interface DemoScreen {
  type: 'demo';
  title: string;
  subtitle?: string;
  images: any[];
  titles: string[];
  subtitles?: string[];
}

export type GenericScreen = {
  id: string;
  type: 'intro' | 'review' | 'question' | 'loading' | 'completion' | 'demo' | 'stats';
  title: string;
  subtitle?: string;
  buttonText?: string;
  [key: string]: any;
};

export interface ScreenComponentProps {
  screen: GenericScreen | DemoScreen | any;
  onContinue: () => void;
  onBack?: () => void;
  progress?: number;
  selectedOptions?: string[];
  onOptionSelect?: (optionId: string) => void;
  isIntroScreen?: boolean;
}
