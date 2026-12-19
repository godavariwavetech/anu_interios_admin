import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../constants/theme';
import type { AssignmentStatus } from '../constants/mockData';

const STATUS_STYLES: Record<AssignmentStatus, { bg: string; fg: string }> = {
  Pending: { bg: colors.warningBg, fg: colors.warning },
  'In Progress': { bg: colors.pinkBg, fg: colors.pink },
  Completed: { bg: colors.successBg, fg: colors.success },
};

export function StatusBadge({ status }: { status: AssignmentStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.fg }]}>{status}</Text>
    </View>
  );
}

export function Tag({ label }: { label: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors.primaryTint }]}>
      <Text style={[styles.text, { color: colors.primaryDark }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: font.size.xs,
    fontWeight: font.weight.bold,
  },
});
