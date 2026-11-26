import React, { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import TourItem from '../../components/TourItem';
import { useTours } from '../../lib/TourProvider';
import { notify } from '../../utils/notify';
import type { Tour } from '../../utils/tour';

export default function FavoritesScreen() {
  const { tours, toggleFavorite } = useTours();
  const favorites = tours.filter((tour) => tour.isFavorite);

  const open = useCallback((tour: Tour) => {
    router.push({ pathname: '/tour/[id]', params: { id: tour.id } });
  }, []);

  const toggle = useCallback(
    async (id: string, next: boolean) => {
      const error = await toggleFavorite(id, next);
      if (error) {
        notify('Không thể cập nhật yêu thích', error);
      }
    },
    [toggleFavorite]
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={favorites}
      keyExtractor={(tour) => tour.id}
      renderItem={({ item }) => <TourItem tour={item} onPress={open} onToggleFavorite={toggle} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>♡</Text>
          <Text style={styles.emptyText}>Chưa có tour yêu thích.{'\n'}Chạm ♡ trên một tour để lưu.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7f7',
  },
  list: {
    paddingTop: 12,
  },
  empty: {
    alignItems: 'center',
    marginTop: 80,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
    color: '#b7c6cb',
  },
  emptyText: {
    textAlign: 'center',
    color: '#667781',
    lineHeight: 20,
  },
});
