import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useTours } from '../../lib/TourProvider';

export default function TabsLayout() {
  const { tours, bookings } = useTours();
  const favoriteCount = tours.filter((tour) => tour.isFavorite).length;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#173b55' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: '#1f6f78',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Khám phá',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Tour yêu thích',
          tabBarLabel: 'Yêu thích',
          tabBarBadge: favoriteCount > 0 ? favoriteCount : undefined,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Tour đã đặt',
          tabBarLabel: 'Đã đặt',
          tabBarBadge: bookings.length > 0 ? bookings.length : undefined,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="ticket-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
