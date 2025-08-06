# Superwall Migration & User ID Synchronization

This document explains the migration from custom paywall to Superwall and the implementation of user ID synchronization between RevenueCat and Superwall.

## What Was the Problem?

The migration guide stated: *"In order to associate RevenueCat subscription data with Superwall paywall events, the RevenueCat app user ID must match the Superwall app user ID."*

Previously:
- RevenueCat was using anonymous users
- Superwall had no user identification
- No event correlation between the two systems

## Solution Implemented

### 1. User ID Management (`app/utils/asyncStorage.ts`)

```typescript
export const getUserId = async (): Promise<string> => {
  let userId = await getData(keys.userId);
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await storeData(keys.userId, userId);
  }
  return userId;
};
```

**Benefits:**
- Generates consistent user IDs that persist across app sessions
- Same ID used for both RevenueCat and Superwall
- Enables proper event correlation and analytics

### 2. Configuration Setup (`app/navigation/CargarConfiguracion.tsx`)

**Before:**
```typescript
// Anonymous RevenueCat usage
Purchases.configure({ apiKey: APIKeys.apple });
const customerInfo = await Purchases.getCustomerInfo();

// No Superwall user identification
```

**After:**
```typescript
// Get consistent user ID
const userId = await getUserId();

// Configure RevenueCat with user ID
Purchases.configure({ apiKey: APIKeys.apple });
const { customerInfo } = await Purchases.logIn(userId);

// Identify user in Superwall with same ID
await superwall.identify(userId);

// Sync user attributes between systems
await superwall.setUserAttributes({
  pais: savedPais || 'unknown',
  edad: savedEdad || 'unknown',
  subscriptionStatus: isSubscribed ? 'active' : 'inactive',
  platform: Platform.OS,
});
```

### 3. Paywall Hook Updates (`app/hooks/useSuperwallPaywall.ts`)

The hook now:
- Updates Superwall user attributes when subscription status changes
- Properly tracks paywall events with consistent user IDs
- Maintains subscription status synchronization

### 4. User Management Utilities (`app/utils/userManagement.ts`)

Added helper functions for:
- `resetUserSession()` - Reset both RevenueCat and Superwall users
- `getCurrentUserId()` - Get current user ID for debugging
- `syncUserAttributes()` - Keep user attributes in sync between systems

## How User ID Synchronization Works

1. **App Launch:**
   - Generate or retrieve existing user ID from AsyncStorage
   - Log in to RevenueCat with this user ID
   - Identify user in Superwall with the same ID

2. **Subscription Events:**
   - When user subscribes through Superwall paywall
   - RevenueCat receives the subscription event
   - Both systems now have the same user ID for the event
   - Analytics and tracking work correctly

3. **User Attributes:**
   - User attributes (country, age, subscription status) are synced
   - Enables better paywall targeting in Superwall
   - Consistent user data across both platforms

## Benefits Achieved

### 1. **Event Correlation**
- RevenueCat subscription events now properly correlate with Superwall paywall events
- Same user ID across both analytics dashboards
- Accurate conversion tracking and analytics

### 2. **Better Targeting**
- Superwall can use subscription status for paywall rules
- User attributes enable sophisticated targeting
- A/B testing works with proper user identification

### 3. **Data Consistency**
- No more anonymous users causing data fragmentation
- Proper user journey tracking
- Accurate lifetime value calculations

### 4. **Future-Proof Architecture**
- Easy to add more user attributes
- Ready for advanced Superwall features
- Proper user management for potential future features

## Usage Examples

### Triggering Paywalls:
```typescript
const { showPaywall } = useSuperwallPaywall();

// Show paywall when feature is locked
showPaywall('feature_locked');

// Show onboarding paywall
showPaywall('onboarding_paywall');
```

### Managing User Sessions:
```typescript
import { resetUserSession, getCurrentUserId } from '@/app/utils/userManagement';

// For debugging
const userId = await getCurrentUserId();
console.log('Current user ID:', userId);

// For logout/reset
await resetUserSession(superwall);
```

## Implementation Notes

- **Backward Compatibility:** Existing anonymous users will get assigned a user ID on next app launch
- **Privacy:** User IDs are app-generated, not personally identifiable
- **Persistence:** User IDs persist across app updates and reinstalls (until app data is cleared)
- **Error Handling:** Fallback to anonymous usage if user ID sync fails

This implementation ensures that RevenueCat and Superwall can properly track the same users, enabling accurate analytics, better targeting, and proper event correlation across both platforms.