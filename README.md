# Tour Việt (TourVN)

Ứng dụng đặt tour du lịch viết bằng **Expo SDK 57 + React Native + Expo Router**, dữ liệu từ MockAPI.

## Tính năng

- **Khám phá**: danh sách tour nhóm theo thành phố (SectionList), sắp xếp theo ngày khởi hành,
  tìm kiếm theo tên, kéo để tải lại, dải "Tour yêu thích" ngang ở đầu trang.
- **Yêu thích**: chạm ♡ để cập nhật lên API (cập nhật lạc quan, tự hoàn tác nếu lỗi); tab riêng có badge.
- **Chi tiết tour**: ảnh, giá, điểm đến, ngày khởi hành, số ngày, số chỗ còn lại.
- **Đặt tour**: chọn số khách (không vượt quá số chỗ), nhập họ tên + SĐT có kiểm tra,
  tính tổng tiền; khi đặt, số chỗ trên API được trừ tương ứng.
- **Tour đã đặt**: lịch sử đặt chỗ lưu trong máy (AsyncStorage); huỷ đặt chỗ sẽ trả lại số chỗ trên API.

## API

`https://6ac9d13f3115bcc95820035e.mockapi.io/tours` (GET danh sách, PUT cập nhật `isFavorite` / `seats`).
Mỗi tour gồm: `id, name, city, days, price, seats, departure (yyyy-MM-dd), image, isFavorite`.

## Cấu trúc

```
src/
  app/
    _layout.tsx           # TourProvider + Stack
    (tabs)/index.tsx      # Khám phá
    (tabs)/favorites.tsx  # Yêu thích
    (tabs)/bookings.tsx   # Tour đã đặt
    tour/[id].tsx         # Chi tiết + đặt tour
  components/TourItem.tsx
  lib/api.ts              # Gọi API
  lib/TourProvider.tsx    # State dùng chung
  utils/tour.ts           # groupByCity, formatDate, getSeatLabel, formatPrice, isTour
  utils/booking.ts        # validateBooking, createBooking
__tests__/                # Jest + Testing Library
```

## Chạy dự án

```bash
npm install
npx expo start
npm test
npm run lint
npm run typecheck
```
