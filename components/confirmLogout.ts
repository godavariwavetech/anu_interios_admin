import { Alert, Platform } from 'react-native';

/** Ask before logging out. React Native's Alert does nothing in a web browser. */
export function confirmLogout(logout: () => Promise<void>) {
  if (Platform.OS === 'web') {
    if (window.confirm('Are you sure you want to log out?')) logout();
    return;
  }
  Alert.alert('Log out', 'Are you sure you want to log out?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Log out', style: 'destructive', onPress: () => logout() },
  ]);
}
