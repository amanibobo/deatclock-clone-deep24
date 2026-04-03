import type { OAuthStrategy } from '@clerk/types';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { alertIfOAuthIncomplete, useClerkOAuthFlow } from '@/hooks/useClerkOAuthFlow';

const ICON_COL = 28;

export default function LoginScreen() {
  const router = useRouter();
  const { start, ready } = useClerkOAuthFlow();
  const [busy, setBusy] = useState<OAuthStrategy | null>(null);

  const runOAuth = useCallback(
    async (strategy: OAuthStrategy) => {
      if (!ready) {
        Alert.alert('Sign-in', 'Still connecting. Try again in a moment.');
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
    [ready, router, start]
  );

  const oauthBusy = (s: OAuthStrategy) => busy === s;
  const anyBusy = busy !== null;
  /** OAuth rows wait for Clerk; phone/email only block while an OAuth flow is running. */
  const oauthRowsDisabled = anyBusy || !ready;
  const phoneEmailDisabled = anyBusy;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.back}>{'\u2039'}</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>Log In</Text>
      <View style={styles.body}>
        <View style={styles.list}>
          <Pressable
            style={({ pressed }) => [
              styles.option,
              oauthRowsDisabled && styles.optionDisabled,
              pressed && !oauthRowsDisabled && styles.optionPressed,
            ]}
            onPress={() => runOAuth('oauth_apple')}
            disabled={oauthRowsDisabled}
            accessibilityRole="button"
            accessibilityLabel="Log In with Apple"
          >
            <View style={styles.optionRow}>
              <View style={styles.iconCol}>
                {!ready || oauthBusy('oauth_apple') ? (
                  <ActivityIndicator color={colors.black} />
                ) : (
                  <FontAwesome5 name="apple" size={22} color={colors.black} brand />
                )}
              </View>
              <Text style={styles.optionText}>Log In with Apple</Text>
              <View style={[styles.iconCol, styles.iconColSpacer]} />
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.option,
              oauthRowsDisabled && styles.optionDisabled,
              pressed && !oauthRowsDisabled && styles.optionPressed,
            ]}
            onPress={() => runOAuth('oauth_google')}
            disabled={oauthRowsDisabled}
            accessibilityRole="button"
            accessibilityLabel="Log In with Google"
          >
            <View style={styles.optionRow}>
              <View style={styles.iconCol}>
                {!ready || oauthBusy('oauth_google') ? (
                  <ActivityIndicator color={colors.black} />
                ) : (
                  <FontAwesome5 name="google" size={20} color={colors.black} brand />
                )}
              </View>
              <Text style={styles.optionText}>Log In with Google</Text>
              <View style={[styles.iconCol, styles.iconColSpacer]} />
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.option,
              phoneEmailDisabled && styles.optionDisabled,
              pressed && !phoneEmailDisabled && styles.optionPressed,
            ]}
            onPress={() => router.push('/phone-sign-in' as Href)}
            disabled={phoneEmailDisabled}
          >
            <View style={styles.optionRow}>
              <View style={styles.iconCol}>
                <Ionicons name="call" size={22} color={colors.black} />
              </View>
              <Text style={styles.optionText}>Log In with Phone</Text>
              <View style={[styles.iconCol, styles.iconColSpacer]} />
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.option,
              phoneEmailDisabled && styles.optionDisabled,
              pressed && !phoneEmailDisabled && styles.optionPressed,
            ]}
            onPress={() => router.push('/sign-in' as Href)}
            disabled={phoneEmailDisabled}
          >
            <View style={styles.optionRow}>
              <View style={styles.iconCol}>
                <Ionicons name="mail" size={22} color={colors.black} />
              </View>
              <Text style={styles.optionText}>Log In with Email</Text>
              <View style={[styles.iconCol, styles.iconColSpacer]} />
            </View>
          </Pressable>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>New member? </Text>
          <Pressable onPress={() => router.push('/sign-up' as Href)}>
            <Text style={styles.footerLink}>Create Account</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  back: {
    fontSize: 36,
    lineHeight: 40,
    color: colors.black,
    fontWeight: '300',
  },
  title: {
    marginTop: 24,
    fontSize: 34,
    fontWeight: '400',
    color: colors.black,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    marginTop: 40,
  },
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
    fontWeight: '400',
    color: colors.black,
    textAlign: 'center',
  },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 16,
  },
  footerText: {
    fontSize: 16,
    color: colors.black,
  },
  footerLink: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});
