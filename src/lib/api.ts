import { isTour, type Tour } from '../utils/tour';

export const API_URL = 'https://6ac9d13f3115bcc95820035e.mockapi.io/tours';

async function ensureOk(response: Response) {
  if (!response.ok) {
    throw new Error(`Máy chủ trả về mã lỗi ${response.status}.`);
  }
  return response;
}

export async function fetchTours(): Promise<Tour[]> {
  const response = await ensureOk(await fetch(`${API_URL}?page=1&limit=12`));
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isTour)) {
    throw new Error('Dữ liệu tour từ máy chủ không hợp lệ.');
  }
  return data;
}

export async function updateTour(id: string, patch: Partial<Tour>): Promise<void> {
  await ensureOk(
    await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
  );
}
