/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'panitia';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at?: string;
}

export type PaymentStatus = 'paid' | 'unpaid';

export interface Mudhohi {
  id: string;
  full_name: string;
  phone_number: string;
  address: string;
  group_name: string; // e.g. "Kelompok Sapi A"
  cow_id: string | null; // linked cow
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export type QueueStatus = 'waiting' | 'distributed';

export interface Mustahiq {
  id: string;
  full_name: string;
  address: string;
  session_number: number; // 1 to N, max 50 per session
  coupon_code: string; // auto generated
  distribution_status: QueueStatus;
  created_at: string;
  updated_at: string;
}

export type SlaughterStatus = 'waiting' | 'slaughtered' | 'skinned' | 'distributed' | 'finished';

export interface Cow {
  id: string;
  cow_name: string; // e.g., "Sapi Limosin 01"
  weight: number; // kg
  owner_group: string; // Kelompok Jemaah
  slaughter_status: SlaughterStatus;
  created_at: string;
  updated_at: string;
}

export interface Panitia {
  id: string;
  full_name: string;
  role: string; // e.g., "Ketua", "Anggota"
  phone_number: string;
  division: string; // e.g., "Pemotongan", "Distribusi", "Humas"
  created_at: string;
  updated_at: string;
}

export interface QurbanSettings {
  id: string;
  qurban_year: number;
  contribution_price: number; // e.g. 3500000
  mosque_name: string;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  message: string;
  module: 'mudhohi' | 'mustahiq' | 'cow' | 'panitia' | 'settings' | 'auth';
  created_at: string;
}

export interface ReportSummary {
  total_cows: number;
  total_mudhohi: number;
  total_mustahiq: number;
  total_meat_distributed: number; // in kg or bags
  distribution_rate: number; // percentage
  total_funds_collected: number;
  total_funds_allocated: number;
}
