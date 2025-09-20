export const Events = {
  Onboarding: {
    ScreenViewed: 'onboarding_screen_viewed',
    OptionSelected: 'onboarding_option_selected',
    Continue: 'onboarding_continue',
    Back: 'onboarding_back',
    ResponseAdded: 'onboarding_response_added',
    NextScreen: 'onboarding_next_screen',
    PreviousScreen: 'onboarding_previous_screen',
    MarkedCompleted: 'onboarding_marked_completed',
    Completed: 'onboarding_completed',
  },
  Paywall: {
    Triggered: 'paywall_triggered',
    Shown: 'paywall_shown',
    Dismissed: 'paywall_dismissed',
    Error: 'paywall_error',
    ShowFailed: 'paywall_show_failed',
    SubscriptionActivated: 'subscription_activated',
    BypassedSubscribed: 'paywall_bypassed_subscribed',
  },
} as const;

export type AnalyticsEventCategory = keyof typeof Events;
export type AnalyticsEventName =
  | (typeof Events)['Onboarding'][keyof (typeof Events)['Onboarding']]
  | (typeof Events)['Paywall'][keyof (typeof Events)['Paywall']];
