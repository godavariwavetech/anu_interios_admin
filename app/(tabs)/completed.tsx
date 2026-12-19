import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomerCard } from '../../components/CustomerCard';
import { SearchBar } from '../../components/SearchBar';
import { api } from '../../constants/api';
import { mapCustomer, type Customer } from '../../constants/mockData';
import { matchesCustomer } from '../../constants/validation';
import { colors, font, radius, spacing } from '../../constants/theme';

export default function Completed() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Customer[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setError(null);
    api
      .listCustomers()
      .then((rows) => active && setItems(rows.map(mapCustomer).filter((c) => c.status === 'Completed')))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(load);

  const results = useMemo(() => items.filter((c) => matchesCustomer(c, query)), [items, query]);

  return (
    <View style={styles.root}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
        <View style={[styles.head, { paddingTop: insets.top + spacing.lg }]}>
          <Text style={styles.title}>Completed</Text>
          <Text style={styles.subtitle}>
            {query.trim() ? `${results.length} of ${items.length}` : items.length} completed customers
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
  retry: { color: colors.primary, fontWeight: font.weight.bold },
});
