import { useAuth, useSignIn, useSignUp, useSSO } from '@clerk/clerk-expo';
import type { OAuthStrategy } from '@clerk/types';
import { useCallback, useMemo } from 'react';
import { Alert } from 'react-native';

import { getClerkOAuthRedirectUrl } from '@/lib/clerkOAuthRedirect';

type StartSSOFlowReturnType = Awaited<
  ReturnType<ReturnType<typeof useSSO>['startSSOFlow']>
>;

/**
 * Wraps Clerk Expo `useSSO` so OAuth only runs after `useSignIn` / `useSignUp` report loaded.
 * Otherwise `startSSOFlow` returns immediately with `createdSessionId: null` (no browser / no error).
 */
export function useClerkOAuthFlow() {
  const { startSSOFlow } = useSSO();
  const { isLoaded: authLoaded } = useAuth();
  const { isLoaded: signInLoaded } = useSignIn();
  const { isLoaded: signUpLoaded } = useSignUp();

  const ready = authLoaded && signInLoaded && signUpLoaded;

  const start = useCallback(
    async (strategy: OAuthStrategy): Promise<StartSSOFlowReturnType> => {
      if (!ready) {
        throw new Error('Still connecting. Try again in a moment.');
      }

      const redirectUrl = getClerkOAuthRedirectUrl();
      if (__DEV__) {
        console.log(
          '[Clerk OAuth] Add this exact URL in Clerk → Native applications → Allowlist for mobile SSO redirect:',
          redirectUrl
        );
      }

      return startSSOFlow({ strategy, redirectUrl });
    },
    [ready, startSSOFlow]
  );

  return useMemo(() => ({ start, ready }), [start, ready]);
}

function shouldAlertOAuthFailure(result: StartSSOFlowReturnType): string | null {
  if (result.createdSessionId) {
    return null;
  }

  if (result.authSessionResult == null) {
    return (
      'OAuth could not start. Wait a second and try again. ' +
      'If it keeps happening, confirm Clerk finished loading and add the redirect URL from the Metro log to your Clerk OAuth allowlist.'
    );
  }

  const r = result.authSessionResult;
  if (r.type === 'cancel' || r.type === 'dismiss') {
    return null;
  }

  if (r.type === 'opened' || r.type === 'locked') {
    return 'Sign-in was interrupted. Try again.';
  }

  if (r.type === 'success' && !r.url) {
    return 'Sign-in returned without a callback URL. Add your app redirect URL in the Clerk Dashboard.';
  }

  return 'Could not finish sign-in. In Clerk, add the redirect URL printed in the Metro console (dev) to allowed OAuth redirect URLs.';
}

export function alertIfOAuthIncomplete(result: StartSSOFlowReturnType) {
  const msg = shouldAlertOAuthFailure(result);
  if (msg) {
    Alert.alert('Sign-in', msg);
  }
}
