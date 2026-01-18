export interface Receipt {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HHMM (24-hour)
  address: string;
  name: string; // Restaurant, Shop, or Transportation Method
  pax: number;
  totalPaid: number;
  taxRate: 8 | 10; // 8% or 10%
  businessPurpose: BusinessPurpose;
  photoUri: string;
  notes: string;
  createdAt: string;
}

export type BusinessPurpose =
  | 'Networking Meals & Entertainment'
  | 'Client Meals & Entertainment'
  | 'Small Gifts';

export const BUSINESS_PURPOSE_OPTIONS: BusinessPurpose[] = [
  'Networking Meals & Entertainment',
  'Client Meals & Entertainment',
  'Small Gifts',
];

export const TAX_RATE_OPTIONS = [8, 10] as const;
