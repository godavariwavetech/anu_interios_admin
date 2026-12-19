import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { colors, font, radius, spacing } from '../constants/theme';

interface Props {
  value: number | string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  valueColor?: string;
  iconColor?: string;
  iconBg?: string;
}

export function StatCard({ value, label, icon, valueColor = colors.textPrimary, iconColor = colors.iconMuted, iconBg = colors.background }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={16} color={iconColor} />
        </View>
      </View>
      <Text style={styles.label}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  value: {
    fontSize: font.size.stat,
    fontWeight: font.weight.heavy,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: spacing.sm,
    fontSize: font.size.sm,
    color: colors.textSecondary,
    fontWeight: font.weight.medium,
  },
});
