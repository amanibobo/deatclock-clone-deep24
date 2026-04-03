import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { ConvexClerkProvider } from '@/components/ConvexClerkProvider';
import { useColorScheme } from '@/components/useColorScheme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <ConvexClerkProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: '#FFF5E2' },
          }}>
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
              animation: 'fade',
              contentStyle: { backgroundColor: '#000000' },
            }}
          />
          <Stack.Screen name="welcome" options={{ headerShown: false, animation: 'fade' }} />
          <Stack.Screen
            name="after-sign-in"
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="collect-name"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen name="login" options={{ headerShown: false, animation: 'slide_from_right' }} />
        </Stack>
      </ThemeProvider>
    </ConvexClerkProvider>
  );
}
