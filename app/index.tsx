import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useAuth } from '../components/AuthContext';
import { FieldError } from '../components/FieldError';
import { ApiError } from '../constants/api';
import { loginNumberError, phoneInput } from '../constants/validation';
import { colors, font, radius, spacing } from '../constants/theme';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Messages appear after the first tap on Login, then follow the typing.
  const [checked, setChecked] = useState(false);
  const errors = { id: loginNumberError(id), password: password ? null : 'Enter your password' };
  const shown = checked ? errors : { id: null, password: null };

  async function onLogin() {
    if (submitting) return;
    setError(null);
    setChecked(true);
    if (errors.id || errors.password) return;
    setSubmitting(true);
    try {
      // The guards in app/_layout.tsx open the right home screen for the role.
      await login(id, password);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.root}>
      {/* Brand header */}
      <LinearGradient
        colors={[colors.headerTop, colors.headerBottom]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + spacing.xxl }]}
      >
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="home" size={26} color={colors.white} />
          </View>
          <View>
            <Text style={styles.brandName}>ANU</Text>
            <Text style={styles.brandSub}>INTERIORS & FURNISHINGS</Text>
          </View>
        </View>
        <Text style={styles.tagline}>Jewelry for Your Home</Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.welcome}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to manage your interior enquiries.</Text>

          <Text style={styles.label}>Mobile Number</Text>
          <View style={[styles.field, shown.id && styles.fieldError]}>
            <Ionicons name="person-outline" size={18} color={colors.iconMuted} />
            <TextInput
              value={id}
              onChangeText={(t) => setId(phoneInput(t))}
              keyboardType="phone-pad"
              autoCapitalize="none"
              placeholder="Enter registered mobile number"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
          </View>
          <FieldError message={shown.id} />

          <Text style={styles.label}>Password</Text>
          <View style={[styles.field, shown.password && styles.fieldError]}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.iconMuted} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="Enter password"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={colors.iconMuted}
              />
            </Pressable>
          </View>
          <FieldError message={shown.password} />

          <Pressable hitSlop={8} style={styles.forgot}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>

          {error ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={16} color={colors.primary} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              submitting && styles.buttonDisabled,
            ]}
            onPress={onLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </Pressable>

          <View style={styles.hintRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
            <Text style={styles.hint}>Your role is detected automatically at sign-in.</Text>
          </View>

          <Text style={styles.footer}>© 2026 ANU Interiors & Furnishings</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxxl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    color: colors.white,
    fontSize: font.size.xxl,
    fontWeight: font.weight.heavy,
    letterSpacing: 1,
  },
  brandSub: {
    color: colors.onDarkMuted,
    fontSize: 10,
    fontWeight: font.weight.semibold,
    letterSpacing: 1.5,
  },
  tagline: {
    marginTop: spacing.xl,
    color: colors.onDarkMuted,
    fontSize: font.size.md,
    fontStyle: 'italic',
    fontWeight: font.weight.bold,
  },
  body: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  welcome: {
    fontSize: font.size.display,
    fontWeight: font.weight.heavy,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: font.size.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: font.size.sm,
    color: colors.textSecondary,
    fontWeight: font.weight.medium,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  fieldError: { borderColor: colors.primary },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 54,
  },
  input: {
    flex: 1,
    fontSize: font.size.md,
    color: colors.textPrimary,
  },
  forgot: { alignSelf: 'flex-end', marginTop: spacing.md },
  forgotText: {
    color: colors.primary,
    fontWeight: font.weight.bold,
    fontSize: font.size.sm,
  },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: { backgroundColor: colors.primaryDark },
  buttonDisabled: { opacity: 0.7 },
  buttonText: {
    color: colors.white,
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
  },
  errorText: { flex: 1, color: colors.primaryDark, fontSize: font.size.sm, fontWeight: font.weight.medium },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  hint: { fontSize: font.size.sm, color: colors.textMuted },
  footer: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: font.size.xs,
    marginTop: spacing.xxxl * 1.5,
  },
});
