import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../constants/theme';

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="cloud-offline-outline" size={36} color={colors.textMuted} />
      <Text style={styles.text}>{message}</Text>
      <Pressable onPress={onRetry} hitSlop={12} accessibilityRole="button">
        <Text style={styles.retry}>Tap to retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl },
  text: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.xl },
  retry: { color: colors.primary, fontWeight: font.weight.bold, fontSize: font.size.md },
});
