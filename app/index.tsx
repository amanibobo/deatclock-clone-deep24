import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const LOGO = require('../assets/images/logo.png');

const LOADING_MS = 2200;

export default function LoadingScreen() {
  const router = useRouter();
  const glow = useRef(new Animated.Value(0.72)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0.68,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [glow]);

  useEffect(() => {
    const t = setTimeout(() => {
      router.replace('/welcome');
    }, LOADING_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.Image
        source={LOGO}
        style={[styles.logo, { opacity: glow }]}
        resizeMode="contain"
        accessibilityLabel="Aftertime"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 140,
    height: 140,
  },
});
