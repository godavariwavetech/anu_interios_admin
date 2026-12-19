import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View, type DimensionValue } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import { Card } from './Card';

/** Fades its children in and out, so all bones of one screen pulse together. */
function Pulse({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.gap, { opacity }]} accessibilityLabel="Loading" testID="skeleton">
      {children}
    </Animated.View>
  );
}

function Bone({ w, h = 12, r = 6 }: { w: DimensionValue; h?: number; r?: number }) {
  return <View style={[styles.bone, { width: w, height: h, borderRadius: r }]} />;
}

function CardBones() {
  return (
    <Card style={styles.card}>
      <View style={styles.between}>
        <Bone w="45%" h={18} />
        <Bone w={76} h={24} r={radius.pill} />
      </View>
      <Bone w="38%" />
      <Bone w="60%" />
      <Bone w="50%" />
      <View style={styles.divider} />
      <View style={styles.between}>
        <Bone w={90} h={24} r={radius.pill} />
        <Bone w={110} h={32} r={radius.pill} />
      </View>
    </Card>
  );
}

function StatBones() {
  return (
    <View style={styles.row}>
      {[0, 1].map((i) => (
        <Card key={i} style={styles.stat}>
          <View style={styles.between}>
            <Bone w={40} h={28} />
            <Bone w={30} h={30} r={radius.pill} />
          </View>
          <Bone w="70%" />
        </Card>
      ))}
    </View>
  );
}

function RowBones() {
  return (
    <View style={styles.row}>
      <Bone w={44} h={44} r={radius.pill} />
      <View style={styles.lines}>
        <Bone w="70%" h={14} />
        <Bone w="40%" h={10} />
      </View>
    </View>
  );
}

export function CustomerListSkeleton() {
  return (
    <Pulse>
      <CardBones />
      <CardBones />
      <CardBones />
    </Pulse>
  );
}

/** Home screens: four counters, then recent activity or customer cards. */
export function HomeSkeleton({ body }: { body: 'activity' | 'customers' }) {
  return (
    <Pulse>
      <StatBones />
      <StatBones />
      <View style={styles.heading}>
        <Bone w="45%" h={20} />
      </View>
      {body === 'customers' ? (
        <>
          <CardBones />
          <CardBones />
        </>
      ) : (
        <>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Bone w="100%" h={54} r={radius.lg} />
            </View>
            <View style={styles.flex}>
              <Bone w="100%" h={54} r={radius.lg} />
            </View>
          </View>
          <Card style={styles.card}>
            <RowBones />
            <RowBones />
            <RowBones />
          </Card>
        </>
      )}
    </Pulse>
  );
}

export function PeopleSkeleton() {
  return (
    <Pulse>
      {[0, 1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <RowBones />
        </Card>
      ))}
    </Pulse>
  );
}

export function DetailSkeleton() {
  return (
    <Pulse>
      <View style={styles.profile}>
        <Bone w={72} h={72} r={radius.pill} />
        <Bone w="50%" h={20} />
        <Bone w="35%" h={24} r={radius.pill} />
      </View>
      <CardBones />
      <CardBones />
    </Pulse>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  bone: { backgroundColor: '#E6E0D6' },
  card: { gap: spacing.md },
  stat: { flex: 1, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  lines: { flex: 1, gap: spacing.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { height: 1, backgroundColor: colors.divider },
  heading: { marginTop: spacing.md },
  profile: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
});
