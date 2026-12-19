import { router, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../components/AuthContext';

// Single source of navigation truth. Runs on every auth/route change and
// moves the user in or out of the protected groups — no per-screen redirects,
// so there is nothing to oscillate against.
function useAuthGate() {
  const { user, loading } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;
    // The login screen is the only route at the root (app/index.tsx), so it has
    // no path segments. Everything else is a protected screen.
    const onLogin = (segments as string[]).length === 0;

    if (!user && !onLogin) {
      router.replace('/'); // logged out anywhere protected -> login
    } else if (user && onLogin) {
      router.replace(user.role === 0 ? '/(tabs)' : '/(emp)'); // logged in on login -> home
    }
  }, [user, loading, segments]);
}

function RootNavigator() {
  useAuthGate();
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(emp)" />
      <Stack.Screen name="customer/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="customer/new" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="employees/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="employees/new" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
