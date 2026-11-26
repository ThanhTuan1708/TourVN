import type { Tour } from './tour';

export interface BookingInput {
  people: number;
  fullName: string;
  phone: string;
}

export interface Booking extends BookingInput {
  id: string;
  tourId: string;
  tourName: string;
  city: string;
  departure: string;
  unitPrice: number;
  total: number;
  createdAt: string;
}

export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

export function validateBooking(input: BookingInput, tour: Pick<Tour, 'seats'>): BookingErrors {
  const errors: BookingErrors = {};
  if (tour.seats <= 0) {
    errors.people = 'Tour đã hết chỗ.';
  } else if (!Number.isInteger(input.people) || input.people < 1) {
    errors.people = 'Số khách phải từ 1 trở lên.';
  } else if (input.people > tour.seats) {
    errors.people = `Chỉ còn ${tour.seats} chỗ.`;
  }
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Vui lòng nhập họ tên người đặt.';
  }
  if (!/^0\d{9}$/.test(input.phone.replace(/\s/g, ''))) {
    errors.phone = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.';
  }
  return errors;
}

export function createBooking(tour: Tour, input: BookingInput, now = new Date()): Booking {
  return {
    id: `BK${now.getTime().toString(36).toUpperCase()}`,
    tourId: tour.id,
    tourName: tour.name,
    city: tour.city,
    departure: tour.departure,
    unitPrice: tour.price,
    people: input.people,
    total: tour.price * input.people,
    fullName: input.fullName.trim(),
    phone: input.phone.replace(/\s/g, ''),
    createdAt: now.toISOString(),
  };
}
