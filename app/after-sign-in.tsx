import { useUser } from '@clerk/clerk-expo';
import { type Href, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

/**
 * Routes new sessions to name collection when `firstName` / `lastName` are empty,
 * otherwise to the main welcome experience.
 */
export default function AfterSignInScreen() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;
    if (!user) {
      router.replace('/login' as Href);
      return;
    }
    const hasName = !!(user.firstName?.trim() || user.lastName?.trim());
    router.replace((hasName ? '/welcome' : '/collect-name') as Href);
  }, [isLoaded, user, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
