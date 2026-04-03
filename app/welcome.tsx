import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Authenticated } from 'convex/react';
import { useQuery } from 'convex/react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { hasConvexBackend } from '@/components/ConvexClerkProvider';
import { colors } from '@/constants/theme';
import { api } from '@/convex/_generated/api';

const BG = require('../assets/images/landing-bg.png');

function ConvexIdentityHint() {
  const viewer = useQuery(api.users.viewer);
  if (!viewer) {
    return null;
  }
  return (
    <Text style={styles.convexHint} numberOfLines={2}>
      Convex: {viewer.email ?? viewer.name ?? viewer.subject}
    </Text>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.scrim} />
        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
          <Text style={styles.wordmark}>Aftertime</Text>
          <View style={styles.bottom}>
            <Text style={styles.headline}>
              We predict{'\n'}
              {"when you'll die."}
            </Text>
            <Text style={styles.sub}>
              Then we help you live longer{'\n'}— starting today
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primary,
                pressed && styles.primaryPressed,
              ]}
              onPress={() => router.push('/login')}
            >
              <Text style={styles.primaryText}>See My Death Date & Plan</Text>
            </Pressable>
            <Pressable
              style={styles.linkWrap}
              onPress={() => router.push('/login')}
            >
              <Text style={styles.link}>Log In</Text>
            </Pressable>
            {hasConvexBackend() ? (
              <Authenticated>
                <ConvexIdentityHint />
              </Authenticated>
            ) : null}
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.black,
  },
  bg: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  safe: {
    flex: 1,
    paddingHorizontal: 24,
  },
  wordmark: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.primary,
  },
  bottom: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 36,
  },
  headline: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 38,
    marginBottom: 12,
  },
  sub: {
    fontSize: 17,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.92)',
    lineHeight: 26,
    marginBottom: 28,
  },
  primary: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    opacity: 0.92,
  },
  primaryText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.buttonText,
  },
  linkWrap: {
    marginTop: 20,
    alignItems: 'center',
  },
  link: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.primary,
  },
  convexHint: {
    marginTop: 12,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
});
