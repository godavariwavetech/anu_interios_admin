import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomerCard } from '../../components/CustomerCard';
import { api } from '../../constants/api';
import { mapCustomer, type AssignmentStatus, type Customer } from '../../constants/mockData';
import { colors, font, radius, spacing } from '../../constants/theme';

type Filter = 'All' | AssignmentStatus;
const FILTERS: Filter[] = ['All', 'Pending', 'In Progress', 'Completed'];

export default function Customers() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setError(null);
    api
      .listCustomers()
      .then((rows) => active && setCustomers(rows.map(mapCustomer)))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(load);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesFilter = filter === 'All' || c.status === filter;
      const matchesQuery =
        !q || c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [query, filter, customers]);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
        <View style={[styles.head, { paddingTop: insets.top + spacing.lg }]}>
          <Text style={styles.title}>Customers</Text>
          <Text style={styles.subtitle}>{results.length} of {customers.length}</Text>

          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.iconMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search by name or address"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.iconMuted} />
              </Pressable>
            ) : null}
          </View>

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
          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxxl }} />
          ) : error ? (
            <View style={styles.empty}>
              <Ionicons name="cloud-offline-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>{error}</Text>
              <Pressable onPress={load} hitSlop={8}>
                <Text style={styles.retry}>Tap to retry</Text>
              </Pressable>
            </View>
          ) : results.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>
                {customers.length === 0 ? 'No customers yet. Add your first one.' : 'No customers match your search.'}
              </Text>
            </View>
          ) : (
            results.map((c) => (
              <CustomerCard key={c.id} customer={c} variant={c.status === 'Completed' ? 'completed' : 'active'} />
            ))
          )}
        </View>
      </ScrollView>

      <Pressable style={[styles.fab, { bottom: insets.bottom + spacing.lg }]} onPress={() => router.push('/customer/new')}>
        <Ionicons name="add" size={28} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  head: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.divider },
  title: { fontSize: font.size.display, fontWeight: font.weight.heavy, color: colors.textPrimary },
  subtitle: { fontSize: font.size.md, color: colors.textSecondary, marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.background, borderRadius: radius.md, paddingHorizontal: spacing.lg, height: 48, marginTop: spacing.lg },
  searchInput: { flex: 1, fontSize: font.size.md, color: colors.textPrimary },
  chips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, paddingRight: spacing.xl },
  chip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.cardBorder },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.semibold, color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.md },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.xl },
  retry: { color: colors.primary, fontWeight: font.weight.bold },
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
