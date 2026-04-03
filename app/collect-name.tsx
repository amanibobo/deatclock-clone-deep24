import { useUser } from '@clerk/clerk-expo';
import { type Href, Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

export default function CollectNameScreen() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !user) return;
    const hasName = !!(user.firstName?.trim() || user.lastName?.trim());
    if (hasName) {
      router.replace('/welcome' as Href);
    }
  }, [isLoaded, user, router]);

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  const onContinue = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await user.update({ firstName: trimmed });
      router.replace('/welcome' as Href);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your name.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.inner}>
          <Text style={styles.title}>What&apos;s your name?</Text>
          <Text style={styles.subtitle}>
            We&apos;ll use this to personalize your plan.
          </Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (error) setError(null);
            }}
            placeholder="Your name"
            placeholderTextColor="rgba(0,0,0,0.35)"
            autoCapitalize="words"
            autoCorrect
            autoFocus
            editable={!submitting}
            returnKeyType="done"
            onSubmitEditing={onContinue}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              (!name.trim() || submitting) && styles.buttonDisabled,
              pressed && !submitting && name.trim() && styles.buttonPressed,
            ]}
            onPress={onContinue}
            disabled={!name.trim() || submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.buttonText} />
            ) : (
              <Text style={styles.buttonText}>Continue</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: 24,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '400',
    color: colors.black,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(0,0,0,0.55)',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 17,
    fontWeight: '400',
    color: colors.black,
    backgroundColor: colors.white,
  },
  error: {
    marginTop: 8,
    fontSize: 14,
    color: '#c62828',
  },
  button: {
    marginTop: 20,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '400',
    color: colors.buttonText,
  },
});
