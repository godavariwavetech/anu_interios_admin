import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomerCard } from './CustomerCard';
import { SearchBar } from './SearchBar';
import { LoadError } from './LoadError';
import { CustomerListSkeleton } from './Skeleton';
import { useCustomers } from './useCustomers';
import { matchesCustomer } from '../constants/validation';
import { colors, font, radius, spacing } from '../constants/theme';

/** Completed tab: everyone for an admin, the assigned ones for an employee. */
export function CompletedScreen() {
  const insets = useSafeAreaInsets();
  const { data, error, load, refresh, refreshing } = useCustomers();
  const items = useMemo(() => (data ?? []).filter((c) => c.status === 'Completed'), [data]);
  const [query, setQuery] = useState('');

  const results = useMemo(() => items.filter((c) => matchesCustomer(c, query)), [items, query]);

  return (
    <View style={styles.root}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
        <View style={[styles.head, { paddingTop: insets.top + spacing.lg }]}>
          <Text style={styles.title}>Completed</Text>
          <Text style={styles.subtitle}>
            {data ? `${query.trim() ? `${results.length} of ${items.length}` : items.length} completed customers` : ' '}
          </Text>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, number or address"
            style={styles.search}
          />
        </View>

        <View style={styles.body}>
          <View style={styles.notice}>
            <Ionicons name="lock-closed" size={16} color={colors.pink} />
            <Text style={styles.noticeText}>Admin can reopen an assignment from the customer screen.</Text>
          </View>

          {error ? <LoadError message={error.message} onRetry={load} /> : null}
          {!data ? (
            error ? null : <CustomerListSkeleton />
          ) : results.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="checkmark-done-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>
                {items.length === 0 ? 'No completed customers yet.' : 'No customers match your search.'}
              </Text>
            </View>
          ) : (
            results.map((c) => <CustomerCard key={c.id} customer={c} variant="completed" />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  head: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  title: { fontSize: font.size.display, fontWeight: font.weight.heavy, color: colors.textPrimary },
  subtitle: { fontSize: font.size.md, color: colors.textSecondary, marginTop: 2 },
  search: { marginTop: spacing.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  body: { paddingHorizontal: spacing.xl, gap: spacing.md },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.pinkBg, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.xs },
  noticeText: { flex: 1, fontSize: font.size.sm, color: colors.pink, fontWeight: font.weight.medium },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center' },
});
