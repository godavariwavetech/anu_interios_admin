import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

const MIN_MS = 1400;
// Same size as "imageWidth" of expo-splash-screen in app.json, so the system's
// splash turns into this one without a jump.
const LOGO = 220;

/**
 * Logo shown while the app starts. It covers the app, which is already loading
 * its first screen underneath, and fades out once `ready`.
 */
export function AppSplash({ ready }: { ready: boolean }) {
  const [shownLongEnough, setShownLongEnough] = useState(false);
  const [gone, setGone] = useState(false);
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const timer = setTimeout(() => setShownLongEnough(true), MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !shownLongEnough) return;
    Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: Platform.OS !== 'web' }).start(() =>
      setGone(true),
    );
  }, [ready, shownLongEnough, opacity]);

  if (gone) return null;
  return (
    <Animated.View style={[styles.root, { opacity }]} onLayout={() => SplashScreen.hide()} testID="splash">
      <StatusBar style="dark" />
      <Animated.Image
        source={require('../assets/splash-icon.png')}
        style={styles.logo}
        resizeMode="contain"
        fadeDuration={0}
      />
      <ActivityIndicator color={colors.primary} style={styles.spinner} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: LOGO, height: LOGO },
  spinner: { position: 'absolute', bottom: '18%' },
});
