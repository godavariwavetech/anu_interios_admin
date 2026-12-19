import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../components/AuthContext';
import { Card } from '../../components/Card';
import { confirmLogout } from '../../components/confirmLogout';
import { CustomerCard } from '../../components/CustomerCard';
import { LoadError } from '../../components/LoadError';
import { SectionHeader } from '../../components/SectionHeader';
import { HomeSkeleton } from '../../components/Skeleton';
import { StatCard } from '../../components/StatCard';
import { useCustomers } from '../../components/useCustomers';
import { formatDate } from '../../constants/mockData';
import { colors, font, radius, spacing } from '../../constants/theme';

const SHOWN = 5; // the Customers tab has the full list

function initialsOf(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function EmployeeHome() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { data, error, load, refresh, refreshing } = useCustomers();

  const { pending, inProgress, completed, open } = useMemo(() => {
    const all = data ?? [];
    const count = (status: string) => all.filter((c) => c.status === status).length;
    return {
      pending: count('Pending'),
      inProgress: count('In Progress'),
      completed: count('Completed'),
      open: all.filter((c) => c.status !== 'Completed'),
    };
  }, [data]);

  return (
    <View style={styles.root}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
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
                <Text style={styles.date}>{formatDate(new Date().toISOString())}</Text>
              </View>
            </View>
            <Pressable style={styles.logoutBtn} hitSlop={8} onPress={() => confirmLogout(logout)}>
              <Ionicons name="log-out-outline" size={18} color={colors.white} />
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {error ? (
            <Card style={styles.errorCard}>
              <LoadError message={error.message} onRetry={load} />
            </Card>
          ) : null}
          {!data ? (
            error ? null : <HomeSkeleton body="customers" />
          ) : (
            <>
              <View style={styles.statsGrid}>
                <StatCard value={data.length} label="My Customers" icon="people" valueColor={colors.textPrimary} iconColor={colors.primary} iconBg={colors.primaryTint} />
                <StatCard value={pending} label="Pending" icon="time" valueColor={colors.warning} iconColor={colors.warning} iconBg={colors.warningBg} />
              </View>
              <View style={styles.statsGrid}>
                <StatCard value={inProgress} label="In Progress" icon="hammer" valueColor={colors.pink} iconColor={colors.pink} iconBg={colors.pinkBg} />
                <StatCard value={completed} label="Completed" icon="checkmark-circle" valueColor={colors.success} iconColor={colors.success} iconBg={colors.successBg} />
              </View>

              <View style={styles.section}>
                <SectionHeader title="To Do" actionLabel="View all" onAction={() => router.push('/(emp)/my-customers')} />
                {open.length === 0 ? (
                  <View style={styles.empty}>
                    <Ionicons name="briefcase-outline" size={40} color={colors.textMuted} />
                    <Text style={styles.emptyText}>
                      {data.length === 0 ? 'No customers assigned to you yet.' : 'All your customers are completed.'}
                    </Text>
                  </View>
                ) : (
                  open.slice(0, SHOWN).map((c) => <CustomerCard key={c.id} customer={c} />)
                )}
              </View>
            </>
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
  content: { paddingHorizontal: spacing.xl, marginTop: -spacing.lg },
  statsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  section: { marginTop: spacing.lg, gap: spacing.md },
  errorCard: { paddingVertical: 0, marginBottom: spacing.md },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.xl },
});
