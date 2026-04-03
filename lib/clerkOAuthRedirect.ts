import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';

/**
 * Redirect URI passed to Clerk for native OAuth.
 *
 * **Clerk Dashboard:** [Native applications](https://dashboard.clerk.com/~/native-applications) →
 * **Allowlist for mobile SSO redirect** — add the URL Metro logs in dev (or use stable URLs below).
 *
 * - **Expo Go, physical device:** URL looks like `exp://10.x.x.x:8081/--/sso-callback` (IP can change).
 * - **Expo Go, simulator/emulator:** With `preferLocalhost`, often `exp://localhost:8081/--/sso-callback` (add once; port must match Metro).
 * **Development / production build:** Usually `aftertime://sso-callback` (see `app.json` `scheme`).
 */
export function getClerkOAuthRedirectUrl(): string {
  return AuthSession.makeRedirectUri({
    path: 'sso-callback',
    // Simulators only (Expo): replaces LAN IP with localhost so the allowlist URL does not churn.
    preferLocalhost: __DEV__ && !Constants.isDevice,
  });
}
