import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../components/AuthContext';
import { Card } from '../../components/Card';
import { SectionHeader } from '../../components/SectionHeader';
import { StatCard } from '../../components/StatCard';
import { api, type DashboardStats } from '../../constants/api';
import { formatDate, type Activity } from '../../constants/mockData';
import { colors, font, radius, spacing } from '../../constants/theme';

const ACTIVITY_ICON: Record<Activity['kind'], keyof typeof Ionicons.glyphMap> = {
  assigned: 'people-outline',
  status: 'create-outline',
  requirement: 'document-text-outline',
  visit: 'walk-outline',
};

function initialsOf(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setError(null);
    api
      .dashboardStats()
      .then((s) => active && setStats(s))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(load);

  function onLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => logout(), // (tabs)/_layout redirects to login once user clears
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
                <Text style={styles.avatarText}>{initialsOf(user?.name || 'Admin')}</Text>
              </View>
              <View>
                <Text style={styles.greeting}>Welcome back,</Text>
                <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
                <Text style={styles.date}>{formatDate(new Date().toISOString())}</Text>
              </View>
            </View>
            <Pressable style={styles.logoutBtn} hitSlop={8} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={18} color={colors.white} />
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxxl }} />
          ) : error ? (
            <Card style={styles.errorCard}>
              <Ionicons name="cloud-offline-outline" size={28} color={colors.primary} />
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={load} hitSlop={8}>
                <Text style={styles.retry}>Tap to retry</Text>
              </Pressable>
            </Card>
          ) : (
            <>
              <View style={styles.statsGrid}>
                <StatCard value={stats!.totalAssigned} label="Total Customers" icon="people" valueColor={colors.textPrimary} iconColor={colors.primary} iconBg={colors.primaryTint} />
                <StatCard value={stats!.pending} label="Pending" icon="time" valueColor={colors.warning} iconColor={colors.warning} iconBg={colors.warningBg} />
              </View>
              <View style={styles.statsGrid}>
                <StatCard value={stats!.inProgress} label="In Progress" icon="hammer" valueColor={colors.pink} iconColor={colors.pink} iconBg={colors.pinkBg} />
                <StatCard value={stats!.completed} label="Completed" icon="checkmark-circle" valueColor={colors.success} iconColor={colors.success} iconBg={colors.successBg} />
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.actionsRow}>
                  <Pressable style={[styles.action, styles.actionFilled]} onPress={() => router.push('/customer/new')}>
                    <Ionicons name="person-add" size={18} color={colors.white} />
                    <Text style={styles.actionFilledText}>Add Customer</Text>
                  </Pressable>
                  <Pressable style={[styles.action, styles.actionOutline]} onPress={() => router.push('/employees/new')}>
                    <Ionicons name="people-outline" size={18} color={colors.primary} />
                    <Text style={styles.actionOutlineText}>Add Employee</Text>
                  </Pressable>
                </View>
                <Pressable style={[styles.action, styles.actionOutline]} onPress={() => router.push('/employees')}>
                  <Ionicons name="list-outline" size={18} color={colors.primary} />
                  <Text style={styles.actionOutlineText}>Manage Employees</Text>
                </Pressable>
              </View>

              <View style={styles.section}>
                <SectionHeader title="Recent Activity" actionLabel="Customers" onAction={() => router.push('/(tabs)/customers')} />
                <Card style={{ padding: 0 }}>
                  {stats!.recentActivity.length === 0 ? (
                    <Text style={styles.emptyActivity}>No activity yet. Add your first customer.</Text>
                  ) : (
                    stats!.recentActivity.map((a, i) => (
                      <View key={a.id} style={[styles.activityRow, i < stats!.recentActivity.length - 1 && styles.activityBorder]}>
                        <View style={styles.activityIcon}>
                          <Ionicons name={ACTIVITY_ICON[a.kind] || 'ellipse-outline'} size={16} color={colors.primary} />
                        </View>
                        <View style={styles.flex}>
                          <Text style={styles.activityText}>{a.text}</Text>
                          <Text style={styles.activityTime}>{a.customer} · {formatDate(a.created_at)}</Text>
                        </View>
                      </View>
                    ))
                  )}
                </Card>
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
  flex: { flex: 1 },
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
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
  section: { marginTop: spacing.xl, gap: spacing.md },
  sectionTitle: { fontSize: font.size.xl, fontWeight: font.weight.heavy, color: colors.textPrimary },
  actionsRow: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, height: 54, borderRadius: radius.lg },
  actionFilled: { backgroundColor: colors.primary },
  actionFilledText: { color: colors.white, fontWeight: font.weight.bold, fontSize: font.size.md },
  actionOutline: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
  actionOutlineText: { color: colors.primary, fontWeight: font.weight.bold, fontSize: font.size.md },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  activityBorder: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  activityIcon: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  activityText: { fontSize: font.size.md, color: colors.textPrimary, fontWeight: font.weight.medium },
  activityTime: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },
  emptyActivity: { padding: spacing.lg, fontSize: font.size.md, color: colors.textMuted },
  errorCard: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xxxl },
  errorText: { fontSize: font.size.md, color: colors.textSecondary, textAlign: 'center' },
  retry: { color: colors.primary, fontWeight: font.weight.bold },
});
