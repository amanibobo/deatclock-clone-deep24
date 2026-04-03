import { useSignInSignal } from '@clerk/clerk-react/experimental';
import { type Href, Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { authStyles as styles } from '@/constants/authStyles';

export default function EmailOtpSignInScreen() {
  const { signIn, errors, fetchStatus } = useSignInSignal();
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [code, setCode] = React.useState('');
  const [phase, setPhase] = React.useState<'email' | 'code'>('email');

  if (!signIn) {
    return null;
  }

  const sendCode = async () => {
    const addr = email.trim();
    const created = await signIn.create({ identifier: addr });
    if (created.error) {
      console.error(created.error);
      return;
    }
    const sent = await signIn.emailCode.sendCode({});
    if (sent.error) {
      console.error(sent.error);
      return;
    }
    setPhase('code');
  };

  const verify = async () => {
    const v = await signIn.emailCode.verifyCode({ code });
    if (v.error) {
      console.error(v.error);
      return;
    }
    if (signIn.status === 'complete') {
      const { error: finErr } = await signIn.finalize({
        navigate: async () => {
          router.replace('/after-sign-in' as Href);
        },
      });
      if (finErr) console.error(finErr);
    }
  };

  if (phase === 'code') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.label}>One-time code</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter code"
          placeholderTextColor="#666666"
          onChangeText={setCode}
          keyboardType="number-pad"
        />
        {errors.fields.code && (
          <Text style={styles.error}>{errors.fields.code.message}</Text>
        )}
        <Pressable
          style={({ pressed }) => [
            styles.button,
            (!code || fetchStatus === 'fetching') && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
          onPress={verify}
          disabled={!code || fetchStatus === 'fetching'}
        >
          <Text style={styles.buttonText}>Verify</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={sendCode}
        >
          <Text style={styles.secondaryButtonText}>Resend code</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={() => {
            setPhase('email');
            setCode('');
          }}
        >
          <Text style={styles.secondaryButtonText}>Use a different email</Text>
        </Pressable>
        <View style={styles.linkContainer}>
          <Link href="/sign-in">
            <Text style={styles.link}>Back to sign in</Text>
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in with email code</Text>
      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        value={email}
        placeholder="you@example.com"
        placeholderTextColor="#666666"
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      {errors.fields.identifier && (
        <Text style={styles.error}>{errors.fields.identifier.message}</Text>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          (!email.trim() || fetchStatus === 'fetching') && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
        onPress={sendCode}
        disabled={!email.trim() || fetchStatus === 'fetching'}
      >
        <Text style={styles.buttonText}>Send code</Text>
      </Pressable>
      <View style={styles.linkContainer}>
        <Link href="/sign-in">
          <Text style={styles.link}>Back to sign in</Text>
        </Link>
      </View>
    </View>
  );
}
