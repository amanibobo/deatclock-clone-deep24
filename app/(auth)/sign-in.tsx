import { useSignInSignal } from '@clerk/clerk-react/experimental';
import { type Href, Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthOAuthButtons } from '@/components/AuthOAuthButtons';
import { authStyles as styles } from '@/constants/authStyles';
import { colors } from '@/constants/theme';

export default function SignInScreen() {
  const { signIn, errors, fetchStatus } = useSignInSignal();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState('');
  const [password, setPassword] = React.useState('');

  if (!signIn) {
    return null;
  }

  const handleSubmit = async () => {
    const { error } = await signIn.password({
      emailAddress,
      password,
    });
    if (error) {
      console.error(JSON.stringify(error, null, 2));
      return;
    }

    if (signIn.status === 'complete') {
      const { error: finErr } = await signIn.finalize({
        navigate: async () => {
          router.replace('/after-sign-in' as Href);
        },
      });
      if (finErr) {
        console.error(finErr);
      }
    } else if (signIn.status === 'needs_second_factor') {
      // Add UI for TOTP / phone MFA using signIn.mfa.* if you enable those strategies.
      console.warn('Sign-in requires a second factor; configure MFA UI for your instance.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in</Text>

      <AuthOAuthButtons disabled={fetchStatus === 'fetching'} />

      <View style={localStyles.dividerRow}>
        <View style={localStyles.dividerLine} />
        <Text style={localStyles.dividerText}>or with password</Text>
        <View style={localStyles.dividerLine} />
      </View>

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        value={emailAddress}
        placeholder="Enter email"
        placeholderTextColor="#666666"
        onChangeText={setEmailAddress}
        keyboardType="email-address"
      />
      {errors.fields.identifier && (
        <Text style={styles.error}>{errors.fields.identifier.message}</Text>
      )}
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        placeholder="Enter password"
        placeholderTextColor="#666666"
        secureTextEntry
        onChangeText={setPassword}
      />
      {errors.fields.password && (
        <Text style={styles.error}>{errors.fields.password.message}</Text>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          (!emailAddress || !password || fetchStatus === 'fetching') && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleSubmit}
        disabled={!emailAddress || !password || fetchStatus === 'fetching'}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>

      <View style={styles.linkContainer}>
        <Link href="/email-otp">
          <Text style={styles.link}>Use email code instead</Text>
        </Link>
      </View>
      <View style={styles.linkContainer}>
        <Link href="/phone-sign-in">
          <Text style={styles.link}>Use phone instead</Text>
        </Link>
      </View>
      <View style={styles.linkContainer}>
        <Text style={styles.muted}>Don&apos;t have an account? </Text>
        <Link href="/sign-up">
          <Text style={styles.link}>Sign up</Text>
        </Link>
      </View>
    </View>
  );
}

const localStyles = StyleSheet.create({
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  dividerText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.black,
    opacity: 0.45,
  },
});
