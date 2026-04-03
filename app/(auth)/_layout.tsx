import { useAuth } from '@clerk/clerk-expo';
import { Redirect, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

function readEnv(key: string): string | undefined {
  const v = process.env[key];
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;
}

function MissingClerkKey() {
  return (
    <View style={missingStyles.box}>
      <Text style={missingStyles.title}>Clerk not configured</Text>
      <Text style={missingStyles.body}>
        Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to a .env file in the project root (see .env.example), then restart Expo.
      </Text>
    </View>
  );
}

function AuthRoutesInner() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (isSignedIn) {
    return <Redirect href="/after-sign-in" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FFF5E2' },
      }}
    />
  );
}

export default function AuthRoutesLayout() {
  if (!readEnv('EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY')) {
    return <MissingClerkKey />;
  }

  return <AuthRoutesInner />;
}

const missingStyles = StyleSheet.create({
  box: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.cream,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.black,
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.black,
  },
});
