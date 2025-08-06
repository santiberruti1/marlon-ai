import { OFFLINE_MODE, getOfflineResponse } from './utils';
import { OnboardingResponse } from '../../types/onboarding';
import { makeApiRequest } from './utils/makeApiRequest';
import i18n from '../../i18n';

export interface OnboardingMetrics {
  seductor: number;
  gracioso: number;
  misterioso: number;
  romantico: number;
  directo: number;
}

export const METRIC_LABELS: Record<keyof OnboardingMetrics, string> = {
  seductor: i18n.t('onboarding.loading.metrics.seductor'),
  gracioso: i18n.t('onboarding.loading.metrics.gracioso'),
  misterioso: i18n.t('onboarding.loading.metrics.misterioso'),
  romantico: i18n.t('onboarding.loading.metrics.romantico'),
  directo: i18n.t('onboarding.loading.metrics.directo'),
};

export const METRIC_ICONS: Record<keyof OnboardingMetrics, string> = {
  seductor: '😈',
  gracioso: '😂',
  misterioso: '🕵️',
  romantico: '🌹',
  directo: '🎯',
};

export const getOnboardingResults = async (onboardingResponses: OnboardingResponse[]): Promise<OnboardingMetrics> => {
  console.log(
    'onboardingResponses:',
    onboardingResponses.map((response) => ({
      question: response.questionTitle,
      answer: response.selectedOptionLabel,
    }))
  );

  if (OFFLINE_MODE) {
    return getOfflineResponse(
      {
        seductor: 85,
        gracioso: 92,
        misterioso: 78,
        romantico: 88,
        directo: 70,
      },
      1000
    );
  }

  try {
    const response = await makeApiRequest<OnboardingMetrics>('onboardingResults', {
      responses: onboardingResponses,
    });
    console.log('response:', response);
    return response;
  } catch (error) {
    console.error('Error getting onboarding results:', error);
    // En caso de error, devolvemos valores dummy
    return {
      seductor: 85,
      gracioso: 92,
      misterioso: 78,
      romantico: 88,
      directo: 70,
    };
  }
};
