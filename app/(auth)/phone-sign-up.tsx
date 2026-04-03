import { useSignUpSignal } from '@clerk/clerk-react/experimental';
import { useAuth } from '@clerk/clerk-expo';
import { type Href, Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { authStyles as styles } from '@/constants/authStyles';

function normalizePhone(raw: string): string {
  const t = raw.trim();
  if (t.startsWith('+')) return t;
  const digits = t.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  return t.startsWith('+') ? t : `+${digits}`;
}

export default function PhoneSignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUpSignal();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = React.useState('');
  const [code, setCode] = React.useState('');
  const [phase, setPhase] = React.useState<'phone' | 'code'>('phone');

  if (!signUp) {
    return null;
  }

  if (signUp.status === 'complete' || isSignedIn) {
    return null;
  }

  const sendCode = async () => {
    const e164 = normalizePhone(phone);
    const { error } = await signUp.create({ phoneNumber: e164 });
    if (error) {
      console.error(error);
      return;
    }
    const sent = await signUp.verifications.sendPhoneCode({});
    if (sent.error) {
      console.error(sent.error);
      return;
    }
    setPhase('code');
  };

  const verify = async () => {
    const v = await signUp.verifications.verifyPhoneCode({ code });
    if (v.error) {
      console.error(v.error);
      return;
    }
    if (signUp.status === 'complete') {
      const { error: finErr } = await signUp.finalize({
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
        <Text style={styles.title}>Verify your phone</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="SMS code"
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
          onPress={() => signUp.verifications.sendPhoneCode({})}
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
          <Link href="/sign-up">
            <Text style={styles.link}>Back to sign up</Text>
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up with phone</Text>
      <Text style={styles.label}>Phone (E.164)</Text>
      <TextInput
        style={styles.input}
        value={phone}
        placeholder="+15555550100"
        placeholderTextColor="#666666"
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      {errors.fields.phoneNumber && (
        <Text style={styles.error}>{errors.fields.phoneNumber.message}</Text>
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
        <Link href="/sign-up">
          <Text style={styles.link}>Back to sign up</Text>
        </Link>
      </View>
    </View>
  );
}
