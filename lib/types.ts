export interface Prize {
  id: string;
  name: string;
  quantity: number;
  percentage: number;
}

export interface SpinResult {
  prizeId: string;
  prizeName: string;
  timestamp: number;
}

export const DEFAULT_PRIZES: Prize[] = [
  { id: '1', name: 'Gói cơ', quantity: 4, percentage: 0.1 },
  { id: '2', name: 'Chuột', quantity: 2, percentage: 0.05 },
  { id: '3', name: 'Bình giữ nhiệt', quantity: 2, percentage: 0.05 },
  { id: '4', name: 'Móc khóa', quantity: 500, percentage: 14 },
  { id: '5', name: 'Huy hiệu', quantity: 350, percentage: 10 },
  { id: '6', name: 'Vòng tay', quantity: 150, percentage: 4 },
  { id: '7', name: 'Bút chì', quantity: 100, percentage: 3 },
  { id: '8', name: 'Thước bookmark', quantity: 150, percentage: 4 },
  { id: '9', name: 'Sticker', quantity: 250, percentage: 7 },
  { id: '10', name: 'Ebook MindX', quantity: 1000, percentage: 28 },
  { id: '11', name: 'Sinh trắc vân tay', quantity: 1000, percentage: 29.8 },
];

export const COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#FFA07A',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
  '#85C1E2',
  '#F8B88B',
  '#52C9BB',
  '#FF8C94',
];
