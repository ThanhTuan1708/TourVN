import React from 'react';
import { Stack } from 'expo-router';
import { TourProvider } from '../lib/TourProvider';

export default function RootLayout() {
  return (
    <TourProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#173b55' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#f4f7f7' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Tour Việt' }} />
        <Stack.Screen name="tour/[id]" options={{ title: 'Chi tiết tour' }} />
      </Stack>
    </TourProvider>
  );
}
