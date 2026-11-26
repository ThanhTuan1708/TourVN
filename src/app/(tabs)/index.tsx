import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import TourItem from '../../components/TourItem';
import { useTours } from '../../lib/TourProvider';
import { notify } from '../../utils/notify';
import { groupByCity, type Tour } from '../../utils/tour';

const STUDENT_NAME = 'NguyenThanhTuan';
const STUDENT_ID = '23636711';

export default function TourScreen() {
  const { tours, loading, refreshing, loadError, refresh, toggleFavorite } = useTours();
  const [searchText, setSearchText] = useState('');

  const filteredTours = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    if (!query) {
      return tours;
    }
    return tours.filter((tour) => tour.name.toLocaleLowerCase().includes(query));
  }, [searchText, tours]);

  const sections = useMemo(() => groupByCity(filteredTours), [filteredTours]);
  const favoriteTours = useMemo(() => tours.filter((tour) => tour.isFavorite), [tours]);

  const handlePressTour = useCallback((tour: Tour) => {
    router.push({ pathname: '/tour/[id]', params: { id: tour.id } });
  }, []);

  const handleToggleFavorite = useCallback(
    async (id: string, next: boolean) => {
      const error = await toggleFavorite(id, next);
      if (error) {
        notify('Không thể cập nhật yêu thích', error);
      }
    },
    [toggleFavorite]
  );

  const handleRefresh = useCallback(async () => {
    const error = await refresh();
    if (error) {
      notify('Không thể tải tour', error);
    }
  }, [refresh]);

  const renderTour = useCallback(
    ({ item }: { item: Tour }) => (
      <TourItem tour={item} onPress={handlePressTour} onToggleFavorite={handleToggleFavorite} />
    ),
    [handlePressTour, handleToggleFavorite]
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string; data: Tour[] } }) => (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {section.title} · {section.data.length} tour
        </Text>
      </View>
    ),
    []
  );

  const renderFavoritesHeader = useCallback(
    () => (
      <View style={styles.favoritesSection}>
        <Text style={styles.favoritesTitle}>Tour yêu thích ({favoriteTours.length})</Text>
        {favoriteTours.length === 0 ? (
          <Text style={styles.emptyFavorites}>Chưa có tour yêu thích</Text>
        ) : (
          <FlatList
            horizontal
            data={favoriteTours}
            keyExtractor={(tour) => tour.id}
            renderItem={({ item }) => (
              <TourItem
                tour={item}
                compact
                onPress={handlePressTour}
                onToggleFavorite={handleToggleFavorite}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.favoriteSeparator} />}
            contentContainerStyle={styles.favoriteList}
            showsHorizontalScrollIndicator={false}
          />
        )}
      </View>
    ),
    [favoriteTours, handlePressTour, handleToggleFavorite]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#173b55" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tour Việt</Text>
        <Text style={styles.studentInfo}>
          {STUDENT_ID} – {STUDENT_NAME}
        </Text>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Tìm tour theo tên..."
          placeholderTextColor="#718096"
          style={styles.searchInput}
          accessibilityLabel="Tìm tour theo tên"
          returnKeyType="search"
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1f6f78" />
          <Text style={styles.loadingText}>Đang tải danh sách tour...</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderTour}
          renderSectionHeader={renderSectionHeader}
          ListHeaderComponent={renderFavoritesHeader}
          ListEmptyComponent={
            <Text style={styles.emptyList}>{loadError ?? 'Không tìm thấy tour phù hợp'}</Text>
          }
          stickySectionHeadersEnabled
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void handleRefresh()}
              colors={['#1f6f78']}
              tintColor="#1f6f78"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#173b55',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: '#173b55',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 25,
    fontWeight: '800',
  },
  studentInfo: {
    marginTop: 4,
    marginBottom: 14,
    color: '#d7e7ed',
    fontSize: 13,
  },
  searchInput: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#ffffff',
    color: '#172b3a',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f7f7',
  },
  loadingText: {
    marginTop: 10,
    color: '#536775',
    fontSize: 15,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
    backgroundColor: '#f4f7f7',
  },
  favoritesSection: {
    paddingTop: 18,
    paddingBottom: 16,
    backgroundColor: '#f4f7f7',
  },
  favoritesTitle: {
    marginHorizontal: 16,
    marginBottom: 12,
    color: '#173b55',
    fontSize: 19,
    fontWeight: '700',
  },
  emptyFavorites: {
    marginHorizontal: 16,
    color: '#6b7d86',
  },
  favoriteList: {
    paddingHorizontal: 16,
  },
  favoriteSeparator: {
    width: 12,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#e4eeee',
  },
  sectionTitle: {
    color: '#234c59',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyList: {
    padding: 24,
    color: '#667781',
    textAlign: 'center',
    fontSize: 15,
  },
});
