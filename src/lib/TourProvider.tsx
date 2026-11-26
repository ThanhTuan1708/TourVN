import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchTours, updateTour } from './api';
import { createBooking, type Booking, type BookingInput } from '../utils/booking';
import type { Tour } from '../utils/tour';

const BOOKINGS_KEY = 'tourvn/bookings/v1';

interface LoadResult {
  tours: Tour[] | null;
  error: string | null;
}

async function loadTours(): Promise<LoadResult> {
  try {
    return { tours: await fetchTours(), error: null };
  } catch (e) {
    return { tours: null, error: e instanceof Error ? e.message : 'Đã xảy ra lỗi không xác định.' };
  }
}

interface TourContextValue {
  tours: Tour[];
  loading: boolean;
  refreshing: boolean;
  loadError: string | null;
  refresh: () => Promise<string | null>;
  getTour: (id: string) => Tour | undefined;
  /** Cập nhật yêu thích (lạc quan), hoàn tác nếu API lỗi. Trả về thông báo lỗi hoặc null. */
  toggleFavorite: (id: string, next: boolean) => Promise<string | null>;
  bookings: Booking[];
  /** Đặt tour: trừ số chỗ trên API rồi lưu đơn đặt vào máy. */
  bookTour: (tourId: string, input: BookingInput) => Promise<Booking>;
  /** Huỷ đơn: trả lại số chỗ trên API rồi xoá đơn khỏi máy. */
  cancelBooking: (booking: Booking) => Promise<void>;
}

const TourContext = createContext<TourContextValue | null>(null);

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const bookingsLoaded = useRef(false);
  const pendingFavorite = useRef(new Set<string>());
  const toursRef = useRef<Tour[]>([]);

  useEffect(() => {
    toursRef.current = tours;
  }, [tours]);

  const applyResult = useCallback((result: LoadResult) => {
    if (result.tours) {
      setTours(result.tours);
    }
    setLoadError(result.error);
    setLoading(false);
    setRefreshing(false);
    return result.error;
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    return applyResult(await loadTours());
  }, [applyResult]);

  useEffect(() => {
    loadTours().then(applyResult);
    AsyncStorage.getItem(BOOKINGS_KEY)
      .then((raw) => {
        const saved = raw ? JSON.parse(raw) : [];
        if (Array.isArray(saved)) {
          setBookings(saved);
        }
      })
      .catch((e) => console.warn('Không đọc được đơn đặt tour', e))
      .finally(() => {
        bookingsLoaded.current = true;
      });
  }, [applyResult]);

  useEffect(() => {
    if (!bookingsLoaded.current) {
      return;
    }
    AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings)).catch((e) =>
      console.warn('Không lưu được đơn đặt tour', e)
    );
  }, [bookings]);

  const patchTour = useCallback((id: string, patch: Partial<Tour>) => {
    setTours((prev) => prev.map((tour) => (tour.id === id ? { ...tour, ...patch } : tour)));
  }, []);

  const toggleFavorite = useCallback(
    async (id: string, next: boolean) => {
      if (pendingFavorite.current.has(id)) {
        return null;
      }
      const previous = toursRef.current.find((tour) => tour.id === id);
      if (!previous) {
        return null;
      }
      pendingFavorite.current.add(id);
      patchTour(id, { isFavorite: next });
      try {
        await updateTour(id, { isFavorite: next });
        return null;
      } catch (e) {
        patchTour(id, { isFavorite: previous.isFavorite });
        return e instanceof Error ? e.message : 'Đã xảy ra lỗi không xác định.';
      } finally {
        pendingFavorite.current.delete(id);
      }
    },
    [patchTour]
  );

  const bookTour = useCallback(
    async (tourId: string, input: BookingInput) => {
      const tour = toursRef.current.find((t) => t.id === tourId);
      if (!tour) {
        throw new Error('Không tìm thấy tour.');
      }
      if (input.people > tour.seats) {
        throw new Error(`Chỉ còn ${tour.seats} chỗ.`);
      }
      const seats = tour.seats - input.people;
      await updateTour(tourId, { seats });
      patchTour(tourId, { seats });
      const booking = createBooking(tour, input);
      bookingsLoaded.current = true;
      setBookings((prev) => [booking, ...prev]);
      return booking;
    },
    [patchTour]
  );

  const cancelBooking = useCallback(
    async (booking: Booking) => {
      const tour = toursRef.current.find((t) => t.id === booking.tourId);
      if (tour) {
        const seats = tour.seats + booking.people;
        await updateTour(tour.id, { seats });
        patchTour(tour.id, { seats });
      }
      bookingsLoaded.current = true;
      setBookings((prev) => prev.filter((b) => b.id !== booking.id));
    },
    [patchTour]
  );

  const value = useMemo<TourContextValue>(
    () => ({
      tours,
      loading,
      refreshing,
      loadError,
      refresh,
      getTour: (id) => tours.find((tour) => tour.id === id),
      toggleFavorite,
      bookings,
      bookTour,
      cancelBooking,
    }),
    [tours, loading, refreshing, loadError, refresh, toggleFavorite, bookings, bookTour, cancelBooking]
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTours(): TourContextValue {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error('useTours must be used inside <TourProvider>');
  }
  return context;
}
