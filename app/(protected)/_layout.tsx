import React, { useEffect, useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, View, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotifications } from '@/hooks/useNotifications';

export default function ProtectedLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  
  // Initialize push notifications
  const { expoPushToken } = useNotifications();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('avatar_url')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setAvatarUrl(data?.avatar_url ?? null));
  }, [user]);

  const tint = '#7c3aed';
  const inactiveColor = colorScheme === 'dark' ? '#9BA1A6' : '#687076';

  // Profile button component for header
  const ProfileButton = () => (
    <TouchableOpacity
      onPress={() => router.push('/(protected)/profile')}
      style={styles.profileButton}
    >
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.headerAvatar}
        />
      ) : (
        <Ionicons name="person-circle" size={32} color="#fff" />
      )}
    </TouchableOpacity>
  );

  // Notification bell button for header
  const NotificationButton = () => (
    <TouchableOpacity
      onPress={() => {
        // TODO: Navigate to notifications screen or show notifications modal
        console.log('Notifications clicked');
      }}
      style={styles.notificationButton}
    >
      <View>
        <Ionicons name="notifications-outline" size={26} color="#fff" />
        {/* Optional: Add a badge for unread notifications */}
      </View>
    </TouchableOpacity>
  );

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          position: 'absolute',
          bottom: 35, // Lift navbar higher to avoid phone navigation
          left: 10,
          right: 10,
          backgroundColor: '#7c3aed',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.6)',
        tabBarItemStyle: {
          borderRadius: 12,
          marginHorizontal: 4,
          marginVertical: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#7c3aed',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerLeft: () => <ProfileButton />,
        headerRight: () => <NotificationButton />,
        headerTitle: '', // Remove default title
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.home,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: t.goals,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "radio-button-on" : "radio-button-off"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="posts"
        options={{
          title: t.posts,
          tabBarIcon: ({ color, size, focused }) => (
            <View style={[styles.centerIcon, focused && styles.centerIconActive]}>
              <Ionicons name="add-circle" size={focused ? 36 : 28} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: t.planner,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "calendar" : "calendar-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="readapp"
        options={{
          title: t.readApp,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "book" : "book-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          href: null, // Hide from tabs
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  profileButton: {
    marginLeft: 16,
  },
  notificationButton: {
    marginRight: 16,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fff',
  },
  centerIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerIconActive: {
    transform: [{ scale: 1.1 }],
  },
});
