export const Events = {
  Onboarding: {
    ScreenViewed: 'Onboarding Screen Viewed',
    OptionSelected: 'Onboarding Option Selected',
    Continue: 'Onboarding Continue',
    Back: 'Onboarding Back',
    ResponseAdded: 'Onboarding Response Added',
    NextScreen: 'Onboarding Next Screen',
    PreviousScreen: 'Onboarding Previous Screen',
    MarkedCompleted: 'Onboarding Marked Completed',
    Completed: 'Onboarding Completed',
  },
  Paywall: {
    Triggered: 'Paywall Triggered',
    Shown: 'Paywall Shown',
    Dismissed: 'Paywall Dismissed',
    Error: 'Paywall Error',
    ShowFailed: 'Paywall Show Failed',
    SubscriptionActivated: 'Subscription Activated',
    BypassedSubscribed: 'Paywall Bypassed - Already Subscribed',
  },
} as const;

export type AnalyticsEventCategory = keyof typeof Events;
export type AnalyticsEventName =
  | (typeof Events)['Onboarding'][keyof (typeof Events)['Onboarding']]
  | (typeof Events)['Paywall'][keyof (typeof Events)['Paywall']];
