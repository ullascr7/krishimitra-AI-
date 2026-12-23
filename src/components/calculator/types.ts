import type { CropType } from '../../types/agri';

export type CalculatorToolId =
  | 'menu'
  | 'tractor'
  | 'expenses'
  | 'crop-calc'
  | 'crop-expenses'
  | 'interest'
  | 'emi'
  | 'sip'
  | 'my-book';

export type ExpenseKind = 'expense' | 'income';

export type ExpenseCategory =
  | 'Seeds'
  | 'Fertilizer'
  | 'Labour'
  | 'Diesel'
  | 'Tractor'
  | 'Spray / Medicine'
  | 'Irrigation'
  | 'Harvest'
  | 'Transport'
  | 'Crop Sale'
  | 'Other';

export interface FarmExpenseEntry {
  id: string;
  kind: ExpenseKind;
  category: ExpenseCategory;
  amount: number;
  note: string;
  date: string;
}

export interface CropExpenseEntry {
  id: string;
  crop: CropType;
  category: Exclude<ExpenseCategory, 'Crop Sale'>;
  amount: number;
  note: string;
  date: string;
}

export interface MyBookEntry {
  id: string;
  person: string;
  phone?: string;
  type: 'gave' | 'got'; // gave = you gave / they owe you; got = you received / you owe them
  amount: number;
  note: string;
  date: string;
}

export const CALC_STORAGE_KEYS = {
  expenses: 'kisanmitra_calc_expenses_v1',
  cropExpenses: 'kisanmitra_calc_crop_expenses_v1',
  myBook: 'kisanmitra_calc_mybook_v1',
} as const;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Seeds',
  'Fertilizer',
  'Labour',
  'Diesel',
  'Tractor',
  'Spray / Medicine',
  'Irrigation',
  'Harvest',
  'Transport',
  'Crop Sale',
  'Other',
];

export const CROP_EXPENSE_CATEGORIES: Array<Exclude<ExpenseCategory, 'Crop Sale'>> = [
  'Seeds',
  'Fertilizer',
  'Spray / Medicine',
  'Labour',
  'Tractor',
  'Irrigation',
  'Diesel',
  'Harvest',
  'Transport',
  'Other',
];

// Default typical input cost per acre (₹) for each of the 15 main crops
export const DEFAULT_COST_PER_ACRE: Record<CropType, number> = {
  Rice: 24000,
  Ragi: 14000,
  Coconut: 18000,
  Maize: 18000,
  Wheat: 19000,
  Jowar: 13000,
  Bajra: 12000,
  Sugarcane: 48000,
  Cotton: 28000,
  Groundnut: 21000,
  Coffee: 42000,
  Arecanut: 38000,
  Banana: 55000,
  Tomato: 45000,
  'Tur Dal': 16000,
};

// Land area conversion factors to Acres
export const AREA_UNITS = [
  { id: 'acre', label: 'Acre', toAcres: 1 },
  { id: 'gunta', label: 'Gunta', toAcres: 1 / 40 },
  { id: 'hectare', label: 'Hectare', toAcres: 2.47105 },
  { id: 'bigha', label: 'Bigha (std)', toAcres: 0.625 },
  { id: 'sqft', label: 'Sq. Feet', toAcres: 1 / 43560 },
  { id: 'sqm', label: 'Sq. Meter', toAcres: 1 / 4046.86 },
] as const;

export type AreaUnitId = (typeof AREA_UNITS)[number]['id'];

export function formatMoney(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}
