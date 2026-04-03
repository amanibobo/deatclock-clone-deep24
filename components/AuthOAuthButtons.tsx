import type { OAuthStrategy } from '@clerk/types';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { type Href, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { alertIfOAuthIncomplete, useClerkOAuthFlow } from '@/hooks/useClerkOAuthFlow';
import { colors } from '@/constants/theme';

const ICON_COL = 28;

type Props = {
  disabled?: boolean;
  /** `login` → "Log In with …" (login screen). `continue` → "Continue with …" (sign-in/up). */
  wording?: 'login' | 'continue';
};

export function AuthOAuthButtons({ disabled, wording = 'continue' }: Props) {
  const router = useRouter();
  const { start, ready } = useClerkOAuthFlow();
  const [busy, setBusy] = useState<OAuthStrategy | null>(null);

  const run = useCallback(
    async (strategy: OAuthStrategy) => {
      if (disabled || !ready) {
        if (!ready) {
          Alert.alert('Sign-in', 'Still connecting. Try again in a moment.');
        }
        return;
      }
      setBusy(strategy);
      try {
        const result = await start(strategy);
        if (result.createdSessionId && result.setActive) {
          await result.setActive({ session: result.createdSessionId });
          router.replace('/after-sign-in' as Href);
        } else {
          alertIfOAuthIncomplete(result);
        }
      } catch (e) {
        Alert.alert(
          'Sign-in failed',
          e instanceof Error ? e.message : 'Something went wrong. Try again.'
        );
      } finally {
        setBusy(null);
      }
    },
    [disabled, ready, router, start]
  );

  const isBusy = (s: OAuthStrategy) => busy === s;
  const anyBusy = busy !== null;
  const oauthDisabled = anyBusy || !!disabled || !ready;

  const googleLabel =
    wording === 'login' ? 'Log In with Google' : 'Continue with Google';
  const appleLabel =
    wording === 'login' ? 'Log In with Apple' : 'Continue with Apple';

  return (
    <View style={styles.list}>
      <Pressable
        style={({ pressed }) => [
          styles.option,
          oauthDisabled && styles.optionDisabled,
          pressed && !oauthDisabled && styles.optionPressed,
        ]}
        onPress={() => run('oauth_apple')}
        disabled={oauthDisabled}
        accessibilityRole="button"
        accessibilityLabel={appleLabel}
      >
        <View style={styles.optionRow}>
          <View style={styles.iconCol}>
            {!ready || isBusy('oauth_apple') ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <FontAwesome5 name="apple" size={22} color={colors.black} brand />
            )}
          </View>
          <Text style={styles.optionText}>{appleLabel}</Text>
          <View style={[styles.iconCol, styles.iconColSpacer]} />
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.option,
          oauthDisabled && styles.optionDisabled,
          pressed && !oauthDisabled && styles.optionPressed,
        ]}
        onPress={() => run('oauth_google')}
        disabled={oauthDisabled}
        accessibilityRole="button"
        accessibilityLabel={googleLabel}
      >
        <View style={styles.optionRow}>
          <View style={styles.iconCol}>
            {!ready || isBusy('oauth_google') ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <FontAwesome5 name="google" size={20} color={colors.black} brand />
            )}
          </View>
          <Text style={styles.optionText}>{googleLabel}</Text>
          <View style={[styles.iconCol, styles.iconColSpacer]} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 14,
  },
  option: {
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  optionDisabled: {
    opacity: 0.65,
  },
  optionPressed: {
    opacity: 0.9,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
  },
  iconCol: {
    width: ICON_COL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconColSpacer: {
    opacity: 0,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
  },
});
