import { Mixpanel } from 'mixpanel-react-native';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

import { OnboardingResponse } from '@/app/types/onboarding';

export type AnalyticsEventProps = Record<string, any>;

class AnalyticsService {
  private instance: Mixpanel | null = null;
  private initialized = false;

  async init(token?: string): Promise<void> {
    if (this.initialized) return;
    if (!token) {
      console.warn('Mixpanel token is missing. Analytics disabled.');
      return;
    }
    try {
      const mixpanel = new Mixpanel(token, true);
      await mixpanel.init();
      this.instance = mixpanel;
      this.initialized = true;

      // Register base super properties
      const appVersion = Constants.expoConfig?.version || Constants.expoConfig?.runtimeVersion || 'unknown';
      this.registerSuperProperties({
        platform: Platform.OS,
        appVersion,
        sdk: 'expo',
      });
    } catch (error) {
      console.error('Failed to initialize Mixpanel:', error);
    }
  }

  async identify(userId: string): Promise<void> {
    if (!this.instance) return;
    try {
      await this.instance.identify(userId);
      // Also set people distinctId to userId
      this.instance.getPeople().set({ distinct_id: userId });
    } catch (error) {
      console.error('Mixpanel identify failed:', error);
    }
  }

  track(eventName: string, props: AnalyticsEventProps = {}): void {
    if (!this.instance) return;
    try {
      this.instance.track(eventName, props);
    } catch (error) {
      console.error(`Mixpanel track failed for ${eventName}:`, error);
    }
  }

  registerSuperProperties(props: AnalyticsEventProps): void {
    if (!this.instance) return;
    try {
      this.instance.registerSuperProperties(props);
    } catch (error) {
      console.error('Mixpanel registerSuperProperties failed:', error);
    }
  }

  setUserProperties(props: AnalyticsEventProps): void {
    if (!this.instance) return;
    try {
      this.instance.getPeople().set(props);
    } catch (error) {
      console.error('Mixpanel setUserProperties failed:', error);
    }
  }

  flush(): void {
    if (!this.instance) return;
    try {
      this.instance.flush();
    } catch (error) {
      console.error('Mixpanel flush failed:', error);
    }
  }
}

export const analytics = new AnalyticsService();

// Helper to map onboarding responses into Mixpanel-friendly properties
export function mapOnboardingResponsesToProps(responses: OnboardingResponse[]): AnalyticsEventProps {
  const props: AnalyticsEventProps = {};

  const upsert = (key: string, value: any) => {
    if (value === undefined || value === null) return;
    props[key] = value;
  };

  for (const r of responses) {
    const id = r.screenId;
    const label = r.selectedOptionLabel;
    const valueId = r.selectedOptionId;

    switch (id) {
      case 'country': {
        const idValue = Array.isArray(valueId) ? valueId[0] : valueId;
        const countryId = typeof idValue === 'string' ? idValue.split('_')[0] : idValue;
        upsert('country', countryId);
        upsert('country_label', Array.isArray(label) ? label[0] : label);
        break;
      }
      case 'age': {
        upsert('age', Array.isArray(label) ? label[0] : label);
        upsert('age_id', Array.isArray(valueId) ? valueId[0] : valueId);
        break;
      }
      case 'platforms': {
        upsert('platforms', Array.isArray(label) ? label : [label]);
        upsert('platforms_id', Array.isArray(valueId) ? valueId : [valueId]);
        break;
      }
      case 'target': {
        upsert('target', Array.isArray(label) ? label[0] : label);
        upsert('target_id', Array.isArray(valueId) ? valueId[0] : valueId);
        break;
      }
      case 'goals': {
        upsert('goals', Array.isArray(label) ? label : [label]);
        upsert('goals_id', Array.isArray(valueId) ? valueId : [valueId]);
        break;
      }
      case 'experience': {
        upsert('experience', Array.isArray(label) ? label[0] : label);
        upsert('experience_id', Array.isArray(valueId) ? valueId[0] : valueId);
        break;
      }
      default: {
        // Generic fallback: store by screen id
        upsert(`${id}_label`, label);
        upsert(`${id}_id`, valueId);
      }
    }
  }

  return props;
}
