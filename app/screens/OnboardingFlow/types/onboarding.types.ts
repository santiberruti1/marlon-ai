export interface DemoScreen {
  type: 'demo';
  title: string;
  subtitle?: string;
  images: any[];
  titles: string[];
  subtitles?: string[];
}

export interface ScreenComponentProps {
  screen: DemoScreen | any;
  onContinue: () => void;
  isIntroScreen?: boolean;
}
