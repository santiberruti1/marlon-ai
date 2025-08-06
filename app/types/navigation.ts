import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  // Main flow screens
  Inicio: undefined;
  ResponderConversacion: undefined;
  ContestarStory: undefined;
  IniciarConversacion: undefined;
  Configuracion: undefined;

  // Onboarding flow screens
  OnboardingFlow: undefined;
};

export type AppNavigatorProp = NativeStackNavigationProp<RootStackParamList>;

export type SubirFotoParams = {
  imagen: string;
};
