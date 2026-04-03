import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { type ReactNode, useMemo } from 'react';

function readEnv(key: string): string | undefined {
  const v = process.env[key];
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;
}

/** True when both Clerk and Convex URL are set — `Authenticated` / `useQuery` are safe. */
export function hasConvexBackend(): boolean {
  return !!(readEnv('EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY') && readEnv('EXPO_PUBLIC_CONVEX_URL'));
}

export function ConvexClerkProvider({ children }: { children: ReactNode }) {
  const publishableKey = readEnv('EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY');
  const convexUrl = readEnv('EXPO_PUBLIC_CONVEX_URL');

  const convex = useMemo(
    () => (convexUrl ? new ConvexReactClient(convexUrl) : null),
    [convexUrl]
  );

  if (!publishableKey) {
    if (__DEV__) {
      console.warn(
        '[ConvexClerkProvider] Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Copy .env.example to .env and add your Clerk publishable key.'
      );
    }
    return <>{children}</>;
  }

  if (!convex) {
    if (__DEV__) {
      console.warn(
        '[ConvexClerkProvider] Missing EXPO_PUBLIC_CONVEX_URL. Clerk is enabled; add your Convex URL from `npx convex dev` to use Convex hooks.'
      );
    }
    return (
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        {children}
      </ClerkProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
