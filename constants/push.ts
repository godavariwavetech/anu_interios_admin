/**
 * Firebase Cloud Messaging registration.
 *
 * After login we grab the device's native FCM token and send it to the API
 * (employees.player_id). The server uses it to notify the employee when a
 * customer is assigned to them.
 *
 * NOTE: remote push is NOT delivered in Expo Go (SDK 53+). Token acquisition
 * throws there, so everything is wrapped in try/catch and simply no-ops until
 * the app runs as a development/production build with google-services.json.
 */

import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { api } from './api';

// Show notifications (with sound) while the app is foregrounded too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let lastRegisteredFor: number | null = null;

export async function registerForPush(userId: number): Promise<void> {
  if (lastRegisteredFor === userId) return; // avoid re-registering every focus
  try {
    if (!Device.isDevice) return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Assignments',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== 'granted') return;

    // Native FCM token on Android (type 'android'), APNs on iOS.
    const token = await Notifications.getDevicePushTokenAsync();
    if (token?.data) {
      await api.registerPlayer(userId, String(token.data));
      lastRegisteredFor = userId;
    }
  } catch {
    // Expo Go / no credentials / permission denied — ignore; push just won't fire.
  }
}

/** On logout, drop this phone's token so it stops getting that user's alerts. */
export async function resetPushRegistration(): Promise<void> {
  lastRegisteredFor = null;
  try {
    await Notifications.unregisterForNotificationsAsync();
  } catch {
    // Not available (web, Expo Go) or offline; logging out must still work.
  }
}
