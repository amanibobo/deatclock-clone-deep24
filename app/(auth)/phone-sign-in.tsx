import { useSignInSignal } from '@clerk/clerk-react/experimental';
import { type Href, Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { authStyles as styles } from '@/constants/authStyles';

/** E.164, e.g. +15555550100 */
function normalizePhone(raw: string): string {
  const t = raw.trim();
  if (t.startsWith('+')) return t;
  const digits = t.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  return t.startsWith('+') ? t : `+${digits}`;
}

export default function PhoneSignInScreen() {
  const { signIn, errors, fetchStatus } = useSignInSignal();
  const router = useRouter();
  const [phone, setPhone] = React.useState('');
  const [code, setCode] = React.useState('');
  const [phase, setPhase] = React.useState<'phone' | 'code'>('phone');

  if (!signIn) {
    return null;
  }

  const sendCode = async () => {
    const e164 = normalizePhone(phone);
    const created = await signIn.create({ identifier: e164 });
    if (created.error) {
      console.error(created.error);
      return;
    }
    const sent = await signIn.phoneCode.sendCode({ phoneNumber: e164 });
    if (sent.error) {
      console.error(sent.error);
      return;
    }
    setPhase('code');
  };

  const verify = async () => {
    const v = await signIn.phoneCode.verifyCode({ code });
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
        <Text style={styles.title}>Enter the code</Text>
        <Text style={styles.label}>SMS code</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="123456"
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
            setPhase('phone');
            setCode('');
          }}
        >
          <Text style={styles.secondaryButtonText}>Use a different number</Text>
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
      <Text style={styles.title}>Sign in with phone</Text>
      <Text style={styles.label}>Phone number (E.164, e.g. +15555550100)</Text>
      <TextInput
        style={styles.input}
        value={phone}
        placeholder="+15555550100"
        placeholderTextColor="#666666"
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      {errors.fields.identifier && (
        <Text style={styles.error}>{errors.fields.identifier.message}</Text>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          (!phone.trim() || fetchStatus === 'fetching') && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
        onPress={sendCode}
        disabled={!phone.trim() || fetchStatus === 'fetching'}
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
