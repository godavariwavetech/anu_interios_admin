import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTabOptions } from '../../components/useTabOptions';
import { colors } from '../../constants/theme';

export default function TabsLayout() {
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
        name="customers"
        options={{
          title: 'Customers',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={(color ?? colors.iconMuted) as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="completed"
        options={{
          title: 'Completed',
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle-outline" color={(color ?? colors.iconMuted) as string} size={size} />,
        }}
      />
    </Tabs>
  );
}
