import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { StatusBadge, Tag } from './Badge';
import { callPhone } from './callPhone';
import { colors, font, radius, spacing } from '../constants/theme';
import type { Customer } from '../constants/mockData';

interface Props {
  customer: Customer;
  onPress?: () => void;
  variant?: 'active' | 'completed';
}

export function CustomerCard({ customer, onPress, variant = 'active' }: Props) {
  const completed = variant === 'completed';
  const go = onPress ?? (() => router.push({ pathname: '/customer/[id]', params: { id: customer.id } }));
  return (
    <Pressable onPress={go} style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.name}>{customer.name}</Text>
        <StatusBadge status={customer.status} />
      </View>

      {customer.phone ? (
        <View style={styles.metaRow}>
          <Ionicons name="call-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta}>{customer.phone}</Text>
        </View>
      ) : null}

      {completed ? (
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta}>Completed on {customer.completedAt}</Text>
        </View>
      ) : (
        <>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={styles.meta} numberOfLines={1}>{customer.area}</Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={14} color={colors.textMuted} />
            <Text style={styles.meta}>
              {customer.assignedTo ? `Assigned to ${customer.assignedTo}` : 'Unassigned'}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name={customer.visited ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={customer.visited ? colors.success : colors.textMuted}
            />
            <Text style={styles.meta}>{customer.visited ? 'Visited' : 'Not visited yet'}</Text>
          </View>
        </>
      )}

      <View style={styles.divider} />

      <View style={styles.footerRow}>
        <View style={styles.scope}>
          <Tag label={customer.scope} />
        </View>
        <View style={styles.actions}>
          {customer.phone ? (
            <Pressable
              onPress={() => callPhone(customer.phone)}
              hitSlop={8}
              style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Call ${customer.name}`}
            >
              <Ionicons name="call" size={14} color={colors.white} />
              <Text style={styles.callText}>Call</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={go} hitSlop={8} style={styles.link}>
            <Text style={styles.linkText}>{completed ? 'View record' : 'Open'}</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.primary} />
          </Pressable>
        </View>
      </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: {
    flex: 1,
    fontSize: font.size.sm,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  // Long scopes wrap instead of pushing the buttons off the card.
  scope: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  callText: {
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    color: colors.white,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  linkText: {
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    color: colors.primary,
  },
});
