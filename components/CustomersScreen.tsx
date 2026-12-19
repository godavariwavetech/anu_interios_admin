import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomerCard } from './CustomerCard';
import { SearchBar } from './SearchBar';
import { LoadError } from './LoadError';
import { CustomerListSkeleton } from './Skeleton';
import { useCustomers } from './useCustomers';
import type { AssignmentStatus } from '../constants/mockData';
import { matchesCustomer } from '../constants/validation';
import { colors, font, radius, spacing } from '../constants/theme';

type Filter = 'All' | AssignmentStatus;
const FILTERS: Filter[] = ['All', 'Pending', 'In Progress', 'Completed'];

/** Customers tab: everyone for an admin, the assigned ones for an employee. */
export function CustomersScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const { data, error, load, refresh, refreshing, isAdmin } = useCustomers();
  const customers = useMemo(() => data ?? [], [data]);

  const results = useMemo(() => {
    return customers.filter((c) => (filter === 'All' || c.status === filter) && matchesCustomer(c, query));
  }, [query, filter, customers]);

  return (
    <View style={styles.root}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
        <View style={[styles.head, { paddingTop: insets.top + spacing.lg }]}>
          <Text style={styles.title}>Customers</Text>
          <Text style={styles.subtitle}>{data ? `${results.length} of ${customers.length}` : ' '}</Text>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, number or address"
            style={styles.search}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {FILTERS.map((f) => {
              const active = f === filter;
              return (
                <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.list}>
          {error ? <LoadError message={error.message} onRetry={load} /> : null}
          {!data ? (
            error ? null : <CustomerListSkeleton />
          ) : results.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>
                {customers.length > 0
                  ? 'No customers match your search.'
                  : isAdmin
                    ? 'No customers yet. Add your first one.'
                    : 'No customers assigned to you yet.'}
              </Text>
            </View>
          ) : (
            results.map((c) => (
              <CustomerCard key={c.id} customer={c} variant={c.status === 'Completed' ? 'completed' : 'active'} />
            ))
          )}
        </View>
      </ScrollView>

      {isAdmin ? (
        <Pressable style={[styles.fab, { bottom: insets.bottom + spacing.lg }]} onPress={() => router.push('/customer/new')}>
          <Ionicons name="add" size={28} color={colors.white} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  head: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.divider },
  title: { fontSize: font.size.display, fontWeight: font.weight.heavy, color: colors.textPrimary },
  subtitle: { fontSize: font.size.md, color: colors.textSecondary, marginTop: 2 },
  search: { marginTop: spacing.lg },
  chips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, paddingRight: spacing.xl },
  chip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.cardBorder },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.semibold, color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.md },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.xl },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.headerBottom,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
});
