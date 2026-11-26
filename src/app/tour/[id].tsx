import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useTours } from '../../lib/TourProvider';
import { validateBooking, type BookingErrors } from '../../utils/booking';
import { notify } from '../../utils/notify';
import { formatDate, formatPrice, getSeatLabel } from '../../utils/tour';

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTour, toggleFavorite, bookTour } = useTours();
  const tour = getTour(String(id));
  const [people, setPeople] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);

  if (!tour) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.muted}>Không tìm thấy tour.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Quay lại</Text>
        </Pressable>
      </View>
    );
  }

  const soldOut = tour.seats <= 0;
  const maxPeople = Math.max(1, tour.seats);

  const handleFavorite = async () => {
    const error = await toggleFavorite(tour.id, !tour.isFavorite);
    if (error) {
      notify('Không thể cập nhật yêu thích', error);
    }
  };

  const handleBook = async () => {
    const input = { people, fullName, phone };
    const nextErrors = validateBooking(input, tour);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookTour(tour.id, input);
      notify(
        'Đặt tour thành công',
        `Mã đặt chỗ #${booking.id}\n${booking.people} khách · ${formatPrice(booking.total)}`
      );
      router.navigate('/bookings');
    } catch (e) {
      notify('Không thể đặt tour', e instanceof Error ? e.message : 'Đã xảy ra lỗi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ title: tour.city }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View>
          <Image source={{ uri: tour.image }} style={styles.image} accessibilityLabel={tour.name} />
          <Pressable
            style={styles.favButton}
            onPress={() => void handleFavorite()}
            accessibilityRole="button"
            accessibilityLabel={tour.isFavorite ? 'Bỏ tour khỏi yêu thích' : 'Thêm tour vào yêu thích'}
          >
            <Text style={styles.favIcon}>{tour.isFavorite ? '♥' : '♡'}</Text>
          </Pressable>
        </View>

        <View style={styles.body}>
          <Text style={styles.name}>{tour.name}</Text>
          <Text style={styles.price}>{formatPrice(tour.price)} / khách</Text>
          <View style={styles.infoGrid}>
            <Info label="Điểm đến" value={tour.city} />
            <Info label="Khởi hành" value={formatDate(tour.departure)} />
            <Info label="Thời gian" value={`${tour.days} ngày`} />
            <Info label="Chỗ trống" value={getSeatLabel(tour.seats)} warn={tour.seats <= 3} />
          </View>

          <Text style={styles.section}>Đặt tour</Text>
          {soldOut ? (
            <Text style={styles.soldOut}>Tour đã hết chỗ.</Text>
          ) : (
            <>
              <View style={styles.peopleRow}>
                <Text style={styles.label}>Số khách</Text>
                <View style={styles.stepper}>
                  <Pressable
                    style={[styles.stepButton, people <= 1 && styles.disabled]}
                    disabled={people <= 1}
                    onPress={() => setPeople((p) => p - 1)}
                    accessibilityLabel="Giảm số khách"
                  >
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.qty}>{people}</Text>
                  <Pressable
                    style={[styles.stepButton, people >= maxPeople && styles.disabled]}
                    disabled={people >= maxPeople}
                    onPress={() => setPeople((p) => p + 1)}
                    accessibilityLabel="Tăng số khách"
                  >
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                </View>
              </View>
              {errors.people ? <Text style={styles.error}>{errors.people}</Text> : null}

              <Text style={styles.label}>Họ tên người đặt</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Nguyễn Văn A"
                placeholderTextColor="#94a3ab"
                style={[styles.input, errors.fullName && styles.inputError]}
                accessibilityLabel="Họ tên người đặt"
              />
              {errors.fullName ? <Text style={styles.error}>{errors.fullName}</Text> : null}

              <Text style={styles.label}>Số điện thoại</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="0901234567"
                placeholderTextColor="#94a3ab"
                keyboardType="phone-pad"
                style={[styles.input, errors.phone && styles.inputError]}
                accessibilityLabel="Số điện thoại"
              />
              {errors.phone ? <Text style={styles.error}>{errors.phone}</Text> : null}
            </>
          )}
        </View>
      </ScrollView>

      {!soldOut ? (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.totalLabel}>Tổng tiền</Text>
            <Text style={styles.total}>{formatPrice(tour.price * people)}</Text>
          </View>
          <Pressable
            style={[styles.bookButton, submitting && styles.disabled]}
            disabled={submitting}
            onPress={() => void handleBook()}
            accessibilityRole="button"
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.bookText}>Đặt tour</Text>
            )}
          </Pressable>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

function Info({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, warn && styles.warn]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7f7',
  },
  content: {
    paddingBottom: 24,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  muted: {
    color: '#667781',
  },
  link: {
    color: '#1f6f78',
    fontWeight: '700',
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: '#dce7e9',
  },
  favButton: {
    position: 'absolute',
    right: 14,
    bottom: -20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  favIcon: {
    color: '#d84c5c',
    fontSize: 24,
    fontWeight: '700',
  },
  body: {
    padding: 16,
    gap: 6,
  },
  name: {
    color: '#1c3544',
    fontSize: 21,
    fontWeight: '800',
    paddingRight: 48,
  },
  price: {
    color: '#1f6f78',
    fontSize: 17,
    fontWeight: '700',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 8,
  },
  infoItem: {
    width: '50%',
    padding: 6,
  },
  infoLabel: {
    color: '#8a9aa2',
    fontSize: 12,
  },
  infoValue: {
    color: '#1c3544',
    fontWeight: '600',
    marginTop: 2,
  },
  warn: {
    color: '#d32f2f',
  },
  section: {
    marginTop: 14,
    color: '#173b55',
    fontSize: 18,
    fontWeight: '700',
  },
  soldOut: {
    color: '#d32f2f',
    fontWeight: '600',
  },
  peopleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: '#3b5964',
    fontWeight: '600',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#e4eeee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: '#173b55',
    fontSize: 18,
    fontWeight: '700',
  },
  qty: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.4,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d3dee1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#172b3a',
  },
  inputError: {
    borderColor: '#d32f2f',
  },
  error: {
    color: '#d32f2f',
    fontSize: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderColor: '#e4eeee',
  },
  totalLabel: {
    color: '#8a9aa2',
    fontSize: 12,
  },
  total: {
    color: '#1f6f78',
    fontSize: 20,
    fontWeight: '800',
  },
  bookButton: {
    backgroundColor: '#1f6f78',
    paddingVertical: 13,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 130,
    alignItems: 'center',
  },
  bookText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
});
