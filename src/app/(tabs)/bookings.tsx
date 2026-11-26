import React, { useState } from 'react';
import { FlatList, Platform, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTours } from '../../lib/TourProvider';
import type { Booking } from '../../utils/booking';
import { notify } from '../../utils/notify';
import { formatDate, formatPrice } from '../../utils/tour';

function confirmCancel(booking: Booking, onConfirm: () => void) {
  const message = `Huỷ ${booking.people} chỗ tour "${booking.tourName}"?`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) {
      onConfirm();
    }
    return;
  }
  Alert.alert('Huỷ đặt tour', message, [
    { text: 'Không', style: 'cancel' },
    { text: 'Huỷ đặt', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function BookingsScreen() {
  const { bookings, cancelBooking } = useTours();
  const [cancelling, setCancelling] = useState<string | null>(null);

  const handleCancel = (booking: Booking) =>
    confirmCancel(booking, async () => {
      setCancelling(booking.id);
      try {
        await cancelBooking(booking);
      } catch (e) {
        notify('Không thể huỷ', e instanceof Error ? e.message : 'Đã xảy ra lỗi.');
      } finally {
        setCancelling(null);
      }
    });

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={bookings}
      keyExtractor={(booking) => booking.id}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🎫</Text>
          <Text style={styles.emptyText}>Bạn chưa đặt tour nào.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Pressable
            onPress={() => router.push({ pathname: '/tour/[id]', params: { id: item.tourId } })}
          >
            <Text style={styles.name}>{item.tourName}</Text>
          </Pressable>
          <Text style={styles.meta}>
            {item.city} · Khởi hành {formatDate(item.departure)}
          </Text>
          <Text style={styles.meta}>
            {item.people} khách × {formatPrice(item.unitPrice)}
          </Text>
          <Text style={styles.meta}>
            Người đặt: {item.fullName} · {item.phone}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.code}>#{item.id}</Text>
            <Text style={styles.total}>{formatPrice(item.total)}</Text>
          </View>
          <Pressable
            style={[styles.cancel, cancelling === item.id && styles.disabled]}
            disabled={cancelling === item.id}
            onPress={() => handleCancel(item)}
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>
              {cancelling === item.id ? 'Đang huỷ...' : 'Huỷ đặt chỗ'}
            </Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7f7',
  },
  list: {
    padding: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    gap: 3,
  },
  name: {
    color: '#1c3544',
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: '#536975',
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  code: {
    color: '#8a9aa2',
    fontSize: 12,
  },
  total: {
    color: '#1f6f78',
    fontSize: 17,
    fontWeight: '800',
  },
  cancel: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#d84c5c',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  disabled: {
    opacity: 0.5,
  },
  cancelText: {
    color: '#d84c5c',
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    marginTop: 80,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 44,
  },
  emptyText: {
    color: '#667781',
  },
});
