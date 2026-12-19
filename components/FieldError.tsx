import { StyleSheet, Text } from 'react-native';
import { colors, font } from '../constants/theme';

/** Message under an input; renders nothing while the input is valid. */
export function FieldError({ message }: { message?: string | null | false }) {
  if (!message) return null;
  return <Text style={styles.text}>{message}</Text>;
}

const styles = StyleSheet.create({
  text: { color: colors.primaryDark, fontSize: font.size.xs, fontWeight: font.weight.medium },
});
