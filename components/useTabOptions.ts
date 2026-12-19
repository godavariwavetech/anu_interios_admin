import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font } from '../constants/theme';

/** Bottom tab bar shared by the admin and the employee home. */
export function useTabOptions() {
  // Android draws the app behind its navigation buttons; keep the tabs above them.
  const { bottom } = useSafeAreaInsets();
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.iconMuted,
    tabBarStyle: {
      backgroundColor: colors.card,
      borderTopColor: colors.divider,
      height: 74 + bottom,
      paddingTop: 5,
      paddingBottom: 8 + bottom,
    },
    tabBarLabelStyle: {
      fontSize: font.size.xs,
      fontWeight: font.weight.semibold,
    },
  };
}
