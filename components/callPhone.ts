import { Alert, Linking } from 'react-native';

/** Opens the phone's dialer with the number filled in. */
export function callPhone(phone: string) {
  Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`).catch(() =>
    Alert.alert('Cannot make a call', `This device could not open the dialer for ${phone}.`),
  );
}
