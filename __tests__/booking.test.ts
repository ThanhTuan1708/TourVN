import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fetchTours, updateTour, API_URL } from '../src/lib/api';
import { createBooking, validateBooking } from '../src/utils/booking';
import { formatPrice, isTour } from '../src/utils/tour';
import type { Tour } from '../src/utils/tour';

const tour: Tour = {
  id: '1',
  name: 'Đà Lạt mộng mơ',
  city: 'Đà Lạt',
  days: 3,
  price: 3590000,
  seats: 4,
  departure: '2026-11-05',
  image: 'https://example.com/da-lat.jpg',
  isFavorite: false,
};

const valid = { people: 2, fullName: 'Nguyễn Văn A', phone: '0901 234 567' };

describe('validateBooking', () => {
  it('accepts a valid booking', () => {
    expect(validateBooking(valid, tour)).toEqual({});
  });

  it('rejects more people than available seats and sold-out tours', () => {
    expect(validateBooking({ ...valid, people: 5 }, tour).people).toBe('Chỉ còn 4 chỗ.');
    expect(validateBooking(valid, { seats: 0 }).people).toBe('Tour đã hết chỗ.');
    expect(validateBooking({ ...valid, people: 0 }, tour).people).toBeDefined();
  });

  it('requires name and a 10-digit phone number', () => {
    const errors = validateBooking({ people: 1, fullName: ' ', phone: '12345' }, tour);
    expect(Object.keys(errors).sort()).toEqual(['fullName', 'phone']);
  });
});

describe('createBooking', () => {
  it('computes the total and normalizes contact info', () => {
    const booking = createBooking(tour, { ...valid, fullName: '  Nguyễn Văn A ' }, new Date('2026-01-01T00:00:00Z'));
    expect(booking).toMatchObject({
      tourId: '1',
      people: 2,
      unitPrice: 3590000,
      total: 7180000,
      fullName: 'Nguyễn Văn A',
      phone: '0901234567',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    expect(booking.id).toMatch(/^BK/);
  });
});

describe('tour helpers', () => {
  it('formats VND prices', () => {
    expect(formatPrice(3590000).replace(/\s/g, ' ')).toMatch(/^3\.590\.000 ₫$/);
  });

  it('validates tour objects', () => {
    expect(isTour(tour)).toBe(true);
    expect(isTour({ ...tour, departure: '05/11/2026' })).toBe(false);
    expect(isTour(null)).toBe(false);
  });
});

describe('api', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  function mockFetch(body: unknown, ok = true, status = 200) {
    const fn = jest.fn(async () => ({ ok, status, json: async () => body }) as unknown as Response);
    global.fetch = fn as unknown as typeof fetch;
    return fn;
  }

  it('loads and validates tours', async () => {
    mockFetch([tour]);
    await expect(fetchTours()).resolves.toEqual([tour]);

    mockFetch([{ ...tour, price: 'free' }]);
    await expect(fetchTours()).rejects.toThrow('không hợp lệ');

    mockFetch('Not found', false, 404);
    await expect(fetchTours()).rejects.toThrow('404');
  });

  it('sends a PUT with the patch', async () => {
    const fn = mockFetch({});
    await updateTour('1', { seats: 2 });
    expect(fn).toHaveBeenCalledWith(`${API_URL}/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seats: 2 }),
    });
  });
});
