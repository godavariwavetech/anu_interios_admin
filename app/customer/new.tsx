import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../components/AuthContext';
import { FieldError } from '../../components/FieldError';
import { api, ApiError, type EmployeeRow } from '../../constants/api';
import { ADDRESS_MAX, NAME_MAX, SCOPE_MAX, addressError, nameError, phoneError, phoneInput } from '../../constants/validation';
import { colors, font, radius, spacing } from '../../constants/theme';

export default function NewCustomerScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [scope, setScope] = useState('');
  const [assignee, setAssignee] = useState<EmployeeRow | null>(null);

  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.employeeDropdown().then(setEmployees).catch(() => setEmployees([]));
  }, []);

  // Messages appear after the first tap on Save, then follow the typing.
  const [checked, setChecked] = useState(false);
  const errors = { name: nameError(name), phone: phoneError(phone), address: addressError(address) };
  const shown = checked ? errors : { name: null, phone: null, address: null };

  async function onSave() {
    if (saving) return;
    setError(null);
    setChecked(true);
    if (errors.name || errors.phone || errors.address) return;
    setSaving(true);
    try {
      await api.createCustomer({
        name: name.trim(),
        phone,
        address: address.trim(),
        scope: scope.trim() || undefined,
        assigned_to: assignee?.id,
        assignedToName: assignee?.name,
        created_by: user?.id,
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save customer');
    } finally {
      setSaving(false);
    }
  }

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
          <Text style={styles.topTitle}>New Customer</Text>
          <View style={styles.iconBtn} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Field label="Customer Name" required>
            <TextInput value={name} onChangeText={setName} maxLength={NAME_MAX} placeholder="e.g. Lakshmi Prasanna" placeholderTextColor={colors.textMuted} style={[styles.input, shown.name && styles.inputError]} />
            <FieldError message={shown.name} />
          </Field>

          <Field label="Phone Number" required>
            <TextInput value={phone} onChangeText={(t) => setPhone(phoneInput(t))} keyboardType="phone-pad" placeholder="10-digit mobile number" placeholderTextColor={colors.textMuted} style={[styles.input, shown.phone && styles.inputError]} />
            <FieldError message={shown.phone} />
          </Field>

          <Field label="Address" required>
            <TextInput value={address} onChangeText={setAddress} maxLength={ADDRESS_MAX} multiline placeholder="Door no, street, area, city" placeholderTextColor={colors.textMuted} style={[styles.input, styles.multiline, shown.address && styles.inputError]} />
            <FieldError message={shown.address} />
          </Field>

          <Field label="Scope of Work (optional)">
            <TextInput value={scope} onChangeText={setScope} maxLength={SCOPE_MAX} placeholder="e.g. Modular Kitchen, Wardrobes" placeholderTextColor={colors.textMuted} style={styles.input} />
          </Field>

          <Field label="Assign to Employee">
            <Pressable style={styles.select} onPress={() => setPickerOpen(true)}>
              <Text style={[styles.selectText, !assignee && styles.selectPlaceholder]}>
                {assignee ? assignee.name : 'Select an employee'}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.iconMuted} />
            </Pressable>
          </Field>

          {error ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={16} color={colors.primary} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable style={[styles.saveBtn, saving && styles.saveDisabled]} onPress={onSave} disabled={saving}>
            {saving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>Save Customer</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPickerOpen(false)}>
          <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
            <Text style={styles.sheetTitle}>Assign to Employee</Text>
            <Pressable style={styles.optionRow} onPress={() => { setAssignee(null); setPickerOpen(false); }}>
              <Text style={styles.optionText}>Unassigned</Text>
              {!assignee ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
            </Pressable>
            {employees.map((e) => (
              <Pressable key={e.id} style={styles.optionRow} onPress={() => { setAssignee(e); setPickerOpen(false); }}>
                <View>
                  <Text style={styles.optionText}>{e.name}</Text>
                  <Text style={styles.optionSub}>{e.number}</Text>
                </View>
                {assignee?.id === e.id ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
              </Pressable>
            ))}
            {employees.length === 0 ? <Text style={styles.optionSub}>No employees yet — add one first.</Text> : null}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.req}> *</Text> : null}
      </Text>
      {children}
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
  body: { padding: spacing.xl, gap: spacing.lg, paddingBottom: spacing.xxxl },
  field: { gap: spacing.sm },
  label: { fontSize: font.size.sm, color: colors.textSecondary, fontWeight: font.weight.medium },
  req: { color: colors.primary },
  input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: radius.md, paddingHorizontal: spacing.lg, height: 52, fontSize: font.size.md, color: colors.textPrimary },
  inputError: { borderColor: colors.primary },
  multiline: { height: 88, paddingTop: spacing.md, textAlignVertical: 'top' },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: radius.md, paddingHorizontal: spacing.lg, height: 52 },
  selectText: { fontSize: font.size.md, color: colors.textPrimary },
  selectPlaceholder: { color: colors.textMuted },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.primaryTint, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  errorText: { flex: 1, color: colors.primaryDark, fontSize: font.size.sm, fontWeight: font.weight.medium },
  saveBtn: { marginTop: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg, height: 54, alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { opacity: 0.7 },
  saveText: { color: colors.white, fontSize: font.size.lg, fontWeight: font.weight.bold },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  sheetTitle: { fontSize: font.size.lg, fontWeight: font.weight.heavy, color: colors.textPrimary, marginBottom: spacing.sm },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider },
  optionText: { fontSize: font.size.md, color: colors.textPrimary, fontWeight: font.weight.medium },
  optionSub: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },
});
