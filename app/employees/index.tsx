import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { api, type EmployeeRow } from '../../constants/api';
import { colors, font, radius, spacing } from '../../constants/theme';

function initialsOf(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function EmployeesScreen() {
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setError(null);
    api
      .listEmployees()
      .then((r) => active && setRows(r))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(load);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.headerTop, colors.headerBottom]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + spacing.md }]}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.white} />
          </Pressable>
          <Text style={styles.topTitle}>Employees</Text>
          <Pressable onPress={() => router.push('/employees/new')} hitSlop={8} style={styles.iconBtn}>
            <Ionicons name="add" size={22} color={colors.white} />
          </Pressable>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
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
        ) : (
          rows.map((e) => (
            <Card key={e.id} style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initialsOf(e.name)}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.name}>{e.name}</Text>
                <Text style={styles.sub}>{e.number}</Text>
              </View>
              <View style={[styles.roleTag, e.role === 0 ? styles.roleAdmin : styles.roleEmp]}>
                <Text style={[styles.roleText, e.role === 0 ? styles.roleTextAdmin : styles.roleTextEmp]}>
                  {e.role === 0 ? 'Admin' : 'Employee'}
                </Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <Pressable style={[styles.fab, { bottom: insets.bottom + spacing.lg }]} onPress={() => router.push('/employees/new')}>
        <Ionicons name="person-add" size={24} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topTitle: { color: colors.white, fontSize: font.size.lg, fontWeight: font.weight.bold },
  iconBtn: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.xl, gap: spacing.md, paddingBottom: 96 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryDark, fontWeight: font.weight.heavy, fontSize: font.size.md },
  name: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.textPrimary },
  sub: { fontSize: font.size.sm, color: colors.textSecondary, marginTop: 2 },
  roleTag: { paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.pill },
  roleAdmin: { backgroundColor: colors.infoBg },
  roleEmp: { backgroundColor: colors.successBg },
  roleText: { fontSize: font.size.xs, fontWeight: font.weight.bold },
  roleTextAdmin: { color: colors.info },
  roleTextEmp: { color: colors.success },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxxl },
  emptyText: { fontSize: font.size.md, color: colors.textMuted, textAlign: 'center' },
  retry: { color: colors.primary, fontWeight: font.weight.bold },
  fab: { position: 'absolute', right: spacing.xl, width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.headerBottom, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
});
