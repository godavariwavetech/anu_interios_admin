import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTabOptions } from '../../components/useTabOptions';
import { colors } from '../../constants/theme';

// These routes are named differently from the admin's tabs on purpose: groups do
// not show in the path, so the same name would give two screens one address.
export default function EmployeeLayout() {
  return (
    <Tabs screenOptions={useTabOptions()}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={(color ?? colors.iconMuted) as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="my-customers"
        options={{
          title: 'Customers',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={(color ?? colors.iconMuted) as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="my-completed"
        options={{
          title: 'Completed',
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle-outline" color={(color ?? colors.iconMuted) as string} size={size} />,
        }}
      />
    </Tabs>
  );
}
