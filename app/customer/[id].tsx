import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../components/AuthContext';
import { StatusBadge, Tag } from '../../components/Badge';
import { callPhone } from '../../components/callPhone';
import { Card } from '../../components/Card';
import { LoadError } from '../../components/LoadError';
import { DetailSkeleton } from '../../components/Skeleton';
import { useLoad } from '../../components/useLoad';
import { api, ApiError, type CustomerStatus, type EmployeeRow } from '../../constants/api';
import { mapCustomerDetail, type Activity, type CustomerDetail } from '../../constants/mockData';
import { NOTE_MAX } from '../../constants/validation';
import { colors, font, radius, spacing } from '../../constants/theme';

const TIMELINE_ICON: Record<Activity['kind'], keyof typeof Ionicons.glyphMap> = {
  assigned: 'person-add-outline',
  status: 'sync-outline',
  requirement: 'document-text-outline',
  visit: 'walk-outline',
};

const STATUSES: CustomerStatus[] = ['Pending', 'In Progress', 'Completed'];

function initialsOf(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function CustomerDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === 0;

  const fetcher = useCallback(() => api.getCustomer(id).then(mapCustomerDetail), [id]);
  const { data: customer, error, load, refresh, refreshing } = useLoad(fetcher);
  const [statusOpen, setStatusOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);

  if (!customer && !error) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingHorizontal: spacing.xl }]}>
        <DetailSkeleton />
      </View>
    );
  }

  if (!customer && error && !(error instanceof ApiError && error.status === 404)) {
    return (
      <View style={[styles.root, styles.center]}>
        <LoadError message={error.message} onRetry={load} />
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={[styles.root, styles.center]}>
        <Ionicons name="alert-circle-outline" size={40} color={colors.textMuted} />
        <Text style={styles.missing}>Customer not found.</Text>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const completed = customer.status === 'Completed';

  return (
    <View style={styles.root}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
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
            <Text style={styles.topTitle}>Customer Details</Text>
            <View style={styles.iconBtn} />
          </View>

          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initialsOf(customer.name)}</Text>
            </View>
            <Text style={styles.name}>{customer.name}</Text>
            <View style={styles.profileBadges}>
              <StatusBadge status={customer.status} />
              <Tag label={customer.scope} />
              {customer.visited ? (
                <View style={styles.visitPill}>
                  <Ionicons name="checkmark-circle" size={13} color={colors.success} />
                  <Text style={styles.visitPillText}>Visited</Text>
                </View>
              ) : null}
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <Card style={styles.gap}>
            <Text style={styles.cardTitle}>Contact</Text>
            <InfoRow icon="call-outline" label="Phone" value={customer.phone} />
            <InfoRow icon="location-outline" label="Address" value={customer.address} />
            <View style={styles.contactActions}>
              <Pressable style={[styles.pillBtn, styles.pillFilled]} onPress={() => callPhone(customer.phone)}>
                <Ionicons name="call" size={16} color={colors.white} />
                <Text style={styles.pillFilledText}>Call</Text>
              </Pressable>
              <Pressable style={[styles.pillBtn, styles.pillOutline]} onPress={() => Linking.openURL(`sms:${customer.phone}`)}>
                <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
                <Text style={styles.pillOutlineText}>Message</Text>
              </Pressable>
            </View>
          </Card>

          <Card style={styles.gap}>
            <Text style={styles.cardTitle}>Assignment</Text>
            <InfoRow icon="briefcase-outline" label="Scope" value={customer.scope} />
            <InfoRow icon="person-outline" label="Assigned to" value={customer.assignedTo ?? 'Unassigned'} />
            <InfoRow icon="sync-outline" label="Status" value={customer.status} />
            <InfoRow icon={customer.visited ? 'checkmark-done-outline' : 'time-outline'} label="Visit" value={customer.visited ? 'Visited on site' : 'Not visited yet'} />
          </Card>

          {customer.note ? (
            <Card style={styles.gap}>
              <Text style={styles.cardTitle}>Note</Text>
              <Text style={styles.notes}>{customer.note}</Text>
            </Card>
          ) : null}

          <Card style={styles.gap}>
            <Text style={styles.cardTitle}>Activity</Text>
            {customer.timeline.length === 0 ? (
              <Text style={styles.notes}>No activity yet.</Text>
            ) : (
              customer.timeline.map((t, i) => {
                const last = i === customer.timeline.length - 1;
                return (
                  <View key={t.id} style={styles.tlRow}>
                    <View style={styles.tlLeft}>
                      <View style={styles.tlIcon}>
                        <Ionicons name={TIMELINE_ICON[t.kind] || 'ellipse-outline'} size={14} color={colors.primary} />
                      </View>
                      {!last ? <View style={styles.tlLine} /> : null}
                    </View>
                    <View style={[styles.flex, !last && styles.tlPad]}>
                      <Text style={styles.tlText}>{t.text}</Text>
                      <Text style={styles.tlTime}>{t.time}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </Card>
        </View>
      </ScrollView>

      <View style={[styles.actionBar, { paddingBottom: insets.bottom + spacing.md }]}>
        {isAdmin ? (
          <>
            <Pressable style={[styles.actionBtn, styles.actionOutline]} onPress={() => setReassignOpen(true)}>
              <Ionicons name="swap-horizontal" size={18} color={colors.primary} />
              <Text style={styles.actionOutlineText}>Reassign</Text>
            </Pressable>
            <Pressable style={[styles.actionBtn, styles.actionFilled]} onPress={() => setStatusOpen(true)}>
              <Ionicons name={completed ? 'refresh' : 'checkmark-circle'} size={18} color={colors.white} />
              <Text style={styles.actionFilledText}>{completed ? 'Reopen / Update' : 'Update Status'}</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={[styles.actionBtn, styles.actionFilled]} onPress={() => setStatusOpen(true)}>
            <Ionicons name="create" size={18} color={colors.white} />
            <Text style={styles.actionFilledText}>Update Visit & Status</Text>
          </Pressable>
        )}
      </View>

      <StatusModal
        visible={statusOpen}
        onClose={() => setStatusOpen(false)}
        customer={customer}
        actorId={user?.id}
        showVisited={!isAdmin}
        onDone={() => { setStatusOpen(false); load(); }}
      />

      <ReassignModal
        visible={reassignOpen}
        onClose={() => setReassignOpen(false)}
        customerId={customer.id}
        actorId={user?.id}
        onDone={() => { setReassignOpen(false); load(); }}
      />
    </View>
  );
}

/* ---------------- Update visit & status ---------------- */

function StatusModal({
  visible, onClose, customer, actorId, showVisited, onDone,
}: {
  visible: boolean;
  onClose: () => void;
  customer: CustomerDetail;
  actorId?: number;
  showVisited: boolean;
  onDone: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<CustomerStatus>(customer.status);
  const [visited, setVisited] = useState<boolean>(!!customer.visited);
  const [note, setNote] = useState(customer.note ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    if (saving) return;
    setError(null);
    setSaving(true);
    try {
      await api.updateCustomerStatus(customer.id, {
        status,
        visited: showVisited ? visited : undefined,
        note: note.trim(),
        actorId,
      });
      onDone();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not update');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]} onPress={() => {}}>
          <Text style={styles.sheetTitle}>Update Status</Text>

          {showVisited ? (
            <Pressable style={styles.toggleRow} onPress={() => setVisited((v) => !v)}>
              <View style={styles.flex}>
                <Text style={styles.toggleLabel}>Visited on site</Text>
                <Text style={styles.toggleSub}>Mark if you have been to the customer.</Text>
              </View>
              <View style={[styles.switch, visited && styles.switchOn]}>
                <View style={[styles.knob, visited && styles.knobOn]} />
              </View>
            </Pressable>
          ) : null}

          <Text style={styles.fieldLabel}>Status</Text>
          <View style={styles.statusRow}>
            {STATUSES.map((s) => {
              const active = s === status;
              return (
                <Pressable key={s} style={[styles.statusChip, active && styles.statusChipActive]} onPress={() => setStatus(s)}>
                  <Text style={[styles.statusChipText, active && styles.statusChipTextActive]}>{s}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            maxLength={NOTE_MAX}
            multiline
            placeholder="Add an update (optional)"
            placeholderTextColor={colors.textMuted}
            style={styles.noteInput}
          />

          {error ? <Text style={styles.modalError}>{error}</Text> : null}

          <Pressable style={[styles.saveBtn, saving && styles.saveDisabled]} onPress={onSave} disabled={saving}>
            {saving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>Save Update</Text>}
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ---------------- Reassign (admin) ---------------- */

function ReassignModal({
  visible, onClose, customerId, actorId, onDone,
}: {
  visible: boolean;
  onClose: () => void;
  customerId: string;
  actorId?: number;
  onDone: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!visible) return;
    api.employeeDropdown().then(setEmployees).catch(() => setEmployees([]));
  }, [visible]);
  useFocusEffect(load);

  async function pick(e: EmployeeRow) {
    if (savingId) return;
    setError(null);
    setSavingId(e.id);
    try {
      await api.assignCustomer(customerId, { assigned_to: e.id, assignedToName: e.name, actorId });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reassign');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]} onPress={() => {}}>
          <Text style={styles.sheetTitle}>Reassign to Employee</Text>
          {error ? <Text style={styles.modalError}>{error}</Text> : null}
          {employees.length === 0 ? (
            <Text style={styles.toggleSub}>No employees available.</Text>
          ) : (
            employees.map((e) => (
              <Pressable key={e.id} style={styles.optionRow} onPress={() => pick(e)} disabled={!!savingId}>
                <View>
                  <Text style={styles.optionText}>{e.name}</Text>
                  <Text style={styles.toggleSub}>{e.number}</Text>
                </View>
                {savingId === e.id ? <ActivityIndicator color={colors.primary} /> : <Ionicons name="chevron-forward" size={18} color={colors.iconMuted} />}
              </Pressable>
            ))
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function InfoRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  missing: { fontSize: font.size.md, color: colors.textSecondary },
  backLink: { color: colors.primary, fontWeight: font.weight.bold },

  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topTitle: { color: colors.white, fontSize: font.size.lg, fontWeight: font.weight.bold },
  iconBtn: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  profile: { alignItems: 'center', marginTop: spacing.lg, gap: spacing.sm },
  avatar: { width: 64, height: 64, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: font.size.xl, fontWeight: font.weight.heavy },
  name: { color: colors.white, fontSize: font.size.xxl, fontWeight: font.weight.heavy },
  profileBadges: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', justifyContent: 'center' },
  visitPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.successBg, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.pill },
  visitPillText: { color: colors.success, fontSize: font.size.xs, fontWeight: font.weight.bold },

  body: { paddingHorizontal: spacing.xl, marginTop: -spacing.lg, gap: spacing.md },
  gap: { gap: spacing.md },
  cardTitle: { fontSize: font.size.lg, fontWeight: font.weight.bold, color: colors.textPrimary },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoIcon: { width: 34, height: 34, borderRadius: radius.pill, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: font.size.xs, color: colors.textMuted },
  infoValue: { fontSize: font.size.md, color: colors.textPrimary, fontWeight: font.weight.medium },

  contactActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  pillBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, height: 46, borderRadius: radius.md },
  pillFilled: { backgroundColor: colors.primary },
  pillFilledText: { color: colors.white, fontWeight: font.weight.bold, fontSize: font.size.md },
  pillOutline: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
  pillOutlineText: { color: colors.primary, fontWeight: font.weight.bold, fontSize: font.size.md },

  notes: { fontSize: font.size.md, color: colors.textSecondary, lineHeight: 22 },

  tlRow: { flexDirection: 'row', gap: spacing.md },
  tlLeft: { alignItems: 'center' },
  tlIcon: { width: 30, height: 30, borderRadius: radius.pill, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  tlLine: { width: 2, flex: 1, backgroundColor: colors.divider, marginVertical: 2 },
  tlPad: { paddingBottom: spacing.lg },
  tlText: { fontSize: font.size.md, color: colors.textPrimary, fontWeight: font.weight.medium },
  tlTime: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },

  actionBar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.md, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.divider },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, height: 52, borderRadius: radius.lg },
  actionFilled: { backgroundColor: colors.primary },
  actionFilledText: { color: colors.white, fontWeight: font.weight.bold, fontSize: font.size.md },
  actionOutline: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
  actionOutlineText: { color: colors.primary, fontWeight: font.weight.bold, fontSize: font.size.md },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
  sheetTitle: { fontSize: font.size.lg, fontWeight: font.weight.heavy, color: colors.textPrimary },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.lg },
  toggleLabel: { fontSize: font.size.md, fontWeight: font.weight.semibold, color: colors.textPrimary },
  toggleSub: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },
  switch: { width: 48, height: 28, borderRadius: radius.pill, backgroundColor: colors.cardBorder, padding: 3, justifyContent: 'center' },
  switchOn: { backgroundColor: colors.success },
  knob: { width: 22, height: 22, borderRadius: radius.pill, backgroundColor: colors.white },
  knobOn: { alignSelf: 'flex-end' },
  fieldLabel: { fontSize: font.size.sm, color: colors.textSecondary, fontWeight: font.weight.medium },
  statusRow: { flexDirection: 'row', gap: spacing.sm },
  statusChip: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.md, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.cardBorder },
  statusChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  statusChipText: { fontSize: font.size.sm, fontWeight: font.weight.semibold, color: colors.textSecondary },
  statusChipTextActive: { color: colors.white },
  noteInput: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: radius.md, padding: spacing.lg, minHeight: 72, fontSize: font.size.md, color: colors.textPrimary, textAlignVertical: 'top' },
  modalError: { color: colors.primary, fontSize: font.size.sm, fontWeight: font.weight.medium },
  saveBtn: { backgroundColor: colors.primary, borderRadius: radius.lg, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xs },
  saveDisabled: { opacity: 0.7 },
  saveText: { color: colors.white, fontSize: font.size.md, fontWeight: font.weight.bold },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider },
  optionText: { fontSize: font.size.md, color: colors.textPrimary, fontWeight: font.weight.medium },
});
