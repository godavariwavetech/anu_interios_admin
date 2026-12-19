import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FieldError } from '../../components/FieldError';
import { api, ApiError, type Role } from '../../constants/api';
import { NAME_MAX, PASSWORD_MAX, nameError, newPasswordError, phoneError, phoneInput } from '../../constants/validation';
import { colors, font, radius, spacing } from '../../constants/theme';

export default function NewEmployeeScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [pwd, setPwd] = useState('');
  const [role, setRole] = useState<Role>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Messages appear after the first tap on Save, then follow the typing.
  const [checked, setChecked] = useState(false);
  const errors = { name: nameError(name), number: phoneError(number), pwd: newPasswordError(pwd) };
  const shown = checked ? errors : { name: null, number: null, pwd: null };

  async function onSave() {
    if (saving) return;
    setError(null);
    setChecked(true);
    if (errors.name || errors.number || errors.pwd) return;
    setSaving(true);
    try {
      await api.createEmployee({ name: name.trim(), number, pwd, role });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save employee');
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
          <Text style={styles.topTitle}>New Employee</Text>
          <View style={styles.iconBtn} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={styles.label}>Full Name <Text style={styles.req}>*</Text></Text>
            <TextInput value={name} onChangeText={setName} maxLength={NAME_MAX} placeholder="e.g. Suresh Kumar" placeholderTextColor={colors.textMuted} style={[styles.input, shown.name && styles.inputError]} />
            <FieldError message={shown.name} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number <Text style={styles.req}>*</Text></Text>
            <TextInput value={number} onChangeText={(t) => setNumber(phoneInput(t))} keyboardType="phone-pad" placeholder="10-digit mobile (used to log in)" placeholderTextColor={colors.textMuted} style={[styles.input, shown.number && styles.inputError]} />
            <FieldError message={shown.number} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password <Text style={styles.req}>*</Text></Text>
            <TextInput value={pwd} onChangeText={setPwd} maxLength={PASSWORD_MAX} autoCapitalize="none" autoCorrect={false} placeholder="At least 4 characters" placeholderTextColor={colors.textMuted} style={[styles.input, shown.pwd && styles.inputError]} />
            <FieldError message={shown.pwd} />
            <Text style={styles.hint}>Share this with the employee so they can sign in.</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <View style={styles.roleRow}>
              <Pressable style={[styles.roleBtn, role === 1 && styles.roleBtnActive]} onPress={() => setRole(1)}>
                <Ionicons name="person-outline" size={18} color={role === 1 ? colors.white : colors.primary} />
                <Text style={[styles.roleBtnText, role === 1 && styles.roleBtnTextActive]}>Employee</Text>
              </Pressable>
              <Pressable style={[styles.roleBtn, role === 0 && styles.roleBtnActive]} onPress={() => setRole(0)}>
                <Ionicons name="shield-checkmark-outline" size={18} color={role === 0 ? colors.white : colors.primary} />
                <Text style={[styles.roleBtnText, role === 0 && styles.roleBtnTextActive]}>Admin</Text>
              </Pressable>
            </View>
          </View>

          {error ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={16} color={colors.primary} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable style={[styles.saveBtn, saving && styles.saveDisabled]} onPress={onSave} disabled={saving}>
            {saving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>Save Employee</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  hint: { fontSize: font.size.xs, color: colors.textMuted },
  roleRow: { flexDirection: 'row', gap: spacing.md },
  roleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, height: 50, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
  roleBtnActive: { backgroundColor: colors.primary },
  roleBtnText: { color: colors.primary, fontWeight: font.weight.bold, fontSize: font.size.md },
  roleBtnTextActive: { color: colors.white },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.primaryTint, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  errorText: { flex: 1, color: colors.primaryDark, fontSize: font.size.sm, fontWeight: font.weight.medium },
  saveBtn: { marginTop: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg, height: 54, alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { opacity: 0.7 },
  saveText: { color: colors.white, fontSize: font.size.lg, fontWeight: font.weight.bold },
});
