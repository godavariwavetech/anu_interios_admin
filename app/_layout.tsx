import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppSplash } from '../components/AppSplash';
import { AuthProvider, useAuth } from '../components/AuthContext';

// The system's splash stays until AppSplash has been drawn on top of the app.
SplashScreen.preventAutoHideAsync();

// The guards are the single source of navigation truth: logging in or out swaps
// which screens exist, so no screen redirects by path. The login screen and both
// home screens all live at "/", which made redirecting there ambiguous.
function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null; // the saved session is still being read

  const isAdmin = user?.role === 0;
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!!user && isAdmin}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!!user && !isAdmin}>
        <Stack.Screen name="(emp)" />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="customer/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="customer/new" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="employees/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="employees/new" options={{ animation: 'slide_from_right' }} />
      </Stack.Protected>
    </Stack>
  );
}

function Splash() {
  const { loading } = useAuth();
  return <AppSplash ready={!loading} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <RootNavigator />
        <Splash />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
