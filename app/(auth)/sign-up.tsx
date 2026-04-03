import { useSignUpSignal } from '@clerk/clerk-react/experimental';
import { useAuth } from '@clerk/clerk-expo';
import { type Href, Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthOAuthButtons } from '@/components/AuthOAuthButtons';
import { authStyles as styles } from '@/constants/authStyles';
import { colors } from '@/constants/theme';

export default function SignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUpSignal();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [code, setCode] = React.useState('');

  if (!signUp) {
    return null;
  }

  const handleSubmit = async () => {
    const { error } = await signUp.password({
      emailAddress,
      password,
    });
    if (error) {
      console.error(JSON.stringify(error, null, 2));
      return;
    }

    const send = await signUp.verifications.sendEmailCode();
    if (send.error) {
      console.error(send.error);
    }
  };

  const handleVerify = async () => {
    const verify = await signUp.verifications.verifyEmailCode({ code });
    if (verify.error) {
      console.error(verify.error);
      return;
    }
    if (signUp.status === 'complete') {
      const { error: finErr } = await signUp.finalize({
        navigate: async () => {
          router.replace('/after-sign-in' as Href);
        },
      });
      if (finErr) {
        console.error(finErr);
      }
    } else {
      console.error('Sign-up attempt not complete:', signUp.status);
    }
  };

  if (signUp.status === 'complete' || isSignedIn) {
    return null;
  }

  if (
    signUp.status === 'missing_requirements' &&
    signUp.unverifiedFields.includes('email_address') &&
    signUp.missingFields.length === 0
  ) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Verify your account</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter your verification code"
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
            fetchStatus === 'fetching' && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleVerify}
          disabled={fetchStatus === 'fetching'}
        >
          <Text style={styles.buttonText}>Verify</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={() => signUp.verifications.sendEmailCode()}
        >
          <Text style={styles.secondaryButtonText}>I need a new code</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up</Text>

      <AuthOAuthButtons disabled={fetchStatus === 'fetching'} />

      <View style={localStyles.dividerRow}>
        <View style={localStyles.dividerLine} />
        <Text style={localStyles.dividerText}>or with email</Text>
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
      {errors.fields.emailAddress && (
        <Text style={styles.error}>{errors.fields.emailAddress.message}</Text>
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
        <Text style={styles.buttonText}>Sign up</Text>
      </Pressable>

      <View style={styles.linkContainer}>
        <Link href="/phone-sign-up">
          <Text style={styles.link}>Sign up with phone instead</Text>
        </Link>
      </View>
      <View style={styles.linkContainer}>
        <Text style={styles.muted}>Already have an account? </Text>
        <Link href="/sign-in">
          <Text style={styles.link}>Sign in</Text>
        </Link>
      </View>

      <View nativeID="clerk-captcha" />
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
