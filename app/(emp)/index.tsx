import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../components/AuthContext';
import { CustomerCard } from '../../components/CustomerCard';
import { api } from '../../constants/api';
import { mapCustomer, type AssignmentStatus, type Customer } from '../../constants/mockData';
import { colors, font, radius, spacing } from '../../constants/theme';

type Filter = 'All' | AssignmentStatus;
const FILTERS: Filter[] = ['All', 'Pending', 'In Progress', 'Completed'];

function initialsOf(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function EmployeeHome() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filter, setFilter] = useState<Filter>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!user) return;
    let active = true;
    setError(null);
    api
      .customersForEmployee(user.id)
      .then((rows) => active && setCustomers(rows.map(mapCustomer)))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user]);

  useFocusEffect(load);

  const results = useMemo(
    () => customers.filter((c) => filter === 'All' || c.status === filter),
    [customers, filter],
  );

  const pending = customers.filter((c) => c.status !== 'Completed').length;

  function onLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => logout(), // (emp)/_layout redirects to login once user clears
      },
    ]);
  }

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
        <LinearGradient
          colors={[colors.headerTop, colors.headerBottom]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + spacing.lg }]}
        >
          <View style={styles.headerRow}>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initialsOf(user?.name || 'Me')}</Text>
              </View>
              <View>
                <Text style={styles.greeting}>Welcome,</Text>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.date}>{pending} active · {customers.length} total</Text>
              </View>
            </View>
            <Pressable style={styles.logoutBtn} hitSlop={8} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={18} color={colors.white} />
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
          <Text style={styles.heroTitle}>My Assigned Customers</Text>
        </LinearGradient>

        <View style={styles.content}>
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
              <Ionicons name="briefcase-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>
                {customers.length === 0 ? 'No customers assigned to you yet.' : 'Nothing in this filter.'}
              </Text>
            </View>
          ) : (
            results.map((c) => (
              <CustomerCard key={c.id} customer={c} variant={c.status === 'Completed' ? 'completed' : 'active'} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: font.weight.heavy, fontSize: font.size.md },
  greeting: { color: colors.onDarkMuted, fontSize: font.size.sm },
  userName: { color: colors.white, fontSize: font.size.xl, fontWeight: font.weight.heavy },
  date: { color: colors.onDarkMuted, fontSize: font.size.xs, marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, height: 38, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.14)' },
  logoutText: { color: colors.white, fontSize: font.size.sm, fontWeight: font.weight.bold },
  heroTitle: { color: colors.white, fontSize: font.size.lg, fontWeight: font.weight.bold, marginTop: spacing.xl },
  content: { paddingHorizontal: spacing.xl, marginTop: spacing.lg, gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, paddingRight: spacing.xl, paddingBottom: spacing.xs },
  chip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.semibold, color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.xl },
  retry: { color: colors.primary, fontWeight: font.weight.bold },
});
