/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase as rawSupabase, isSupabaseConfigured } from '../integrations/supabase/client';
const supabase = rawSupabase as any;
import { Cow, Mudhohi, Mustahiq, Panitia, QurbanSettings, ActivityLog, PaymentStatus, QueueStatus, SlaughterStatus } from '../types';

const STORAGE_KEYS = {
  COWS: 'qurban_app_cows',
  MUDHOHI: 'qurban_app_mudhohi',
  MUSTAHIQ: 'qurban_app_mustahiq',
  PANITIA: 'qurban_app_panitia',
  SETTINGS: 'qurban_app_settings',
  ACTIVITIES: 'qurban_app_activities',
};

// HELPER: Generate UUID
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// INITIAL SEED DATA
const defaultCows: Cow[] = [
  {
    id: 'cow-1',
    cow_name: 'Sapi Limosin Kupang A',
    weight: 520,
    owner_group: 'Rombongan Jamaah A',
    slaughter_status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cow-2',
    cow_name: 'Sapi Brahman Kediri B',
    weight: 480,
    owner_group: 'Rombongan Jamaah B',
    slaughter_status: 'slaughtered',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cow-3',
    cow_name: 'Sapi Simental Madura C',
    weight: 610,
    owner_group: 'Keluarga Pak H. Syukron',
    slaughter_status: 'skinned',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cow-4',
    cow_name: 'Sapi Sumba Ongole D',
    weight: 380,
    owner_group: 'Al-Fatih Bersama',
    slaughter_status: 'distributed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const defaultMudhohi = (cows: Cow[]): Mudhohi[] => [
  {
    id: 'mudhohi-1',
    full_name: 'Haji Ahmad Syukron',
    phone_number: '081234567890',
    address: 'Jl. Raya Masjid No. 45, Kebayoran Baru, Jakarta Selatan',
    group_name: 'Keluarga Pak H. Syukron',
    cow_id: cows[2].id, // Simental Madura C
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mudhohi-2',
    full_name: 'Ibu Siti Khadijah',
    phone_number: '081122334455',
    address: 'Kav. Hijrah Indah Blok C3, Bandung',
    group_name: 'Rombongan Jamaah A',
    cow_id: cows[0].id, // Limosin Kupang A
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mudhohi-3',
    full_name: 'Bapak Bambang Wijaya',
    phone_number: '081344445555',
    address: 'Perumahan Indah Mulia No. 12, Surabaya',
    group_name: 'Rombongan Jamaah B',
    cow_id: cows[1].id, // Brahman Kediri B
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mudhohi-4',
    full_name: 'Ustadz Hanan Attaki',
    phone_number: '085712123434',
    address: 'Jl. Damai Sejahtera Gg. 5, Malang',
    group_name: 'Al-Fatih Bersama',
    cow_id: cows[3].id, // Sumba Ongole D
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mudhohi-5',
    full_name: 'Ibu Fatimah Az-Zahra',
    phone_number: '089988776655',
    address: 'Kompleks Baiturrahman No. 8, Solo',
    group_name: 'Rombongan Jamaah A',
    cow_id: cows[0].id,
    payment_status: 'unpaid',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const defaultMustahiq: Mustahiq[] = [
  {
    id: 'mst-1',
    full_name: 'Slamet Rahardjo',
    address: 'Kampung Dalam Gg. 2, Kebayoran',
    session_number: 1,
    coupon_code: 'QRN-1-001',
    distribution_status: 'distributed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mst-2',
    full_name: 'Mbah Atmo',
    address: 'Kampung Baru No. 10, Kebayoran',
    session_number: 1,
    coupon_code: 'QRN-1-002',
    distribution_status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mst-3',
    full_name: 'Ibu Sumarni',
    address: 'Dusun Krajan Timur RT 02/03',
    session_number: 1,
    coupon_code: 'QRN-1-003',
    distribution_status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mst-4',
    full_name: 'Pak Mamat Sejahtera',
    address: 'Samping Rel KA RT 04/02',
    session_number: 2,
    coupon_code: 'QRN-2-004',
    distribution_status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mst-5',
    full_name: 'Asep Sunandar',
    address: 'Gubug Kulon Kali RT 09/01',
    session_number: 2,
    coupon_code: 'QRN-2-005',
    distribution_status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const defaultPanitia: Panitia[] = [
  {
    id: 'pan-1',
    full_name: 'Muhammad Al-Ghifari',
    role: 'Ketua Panitia',
    phone_number: '081234567891',
    division: 'Pengurus Inti',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pan-2',
    full_name: 'Ujang Sukandar',
    role: 'Koordinator Penyembelihan',
    phone_number: '081123456789',
    division: 'Pemotongan',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pan-3',
    full_name: 'Siti Aisyah',
    role: 'Koordinator Distribusi',
    phone_number: '081399887766',
    division: 'Distribusi',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pan-4',
    full_name: 'Rizki Febrian',
    role: 'Staf Humas & IT',
    phone_number: '085711112222',
    division: 'Humas & Logistik',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const defaultSettings: QurbanSettings = {
  id: 'settings-global',
  qurban_year: 1447,
  contribution_price: 3500000,
  mosque_name: 'Masjid Raya Al-Ihsan',
  logo_url: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const defaultActivities: ActivityLog[] = [
  {
    id: 'act-1',
    message: 'Aplikasi Qurban App diinisialisasi dengan data simulasi yang kaya.',
    module: 'settings',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'act-2',
    message: 'Bapak Haji Ahmad Syukron menyetor dana Qurban sebesar Rp 3.500.000.',
    module: 'mudhohi',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'act-3',
    message: 'Sapi Brahman Kediri B masuk ke status penyembelihan.',
    module: 'cow',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  }
];

// INITIALIZE LOCAL STORAGE IF UNCONFIGURED
const initializeLocalData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.COWS)) {
    localStorage.setItem(STORAGE_KEYS.COWS, JSON.stringify(defaultCows));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MUDHOHI)) {
    const cows = JSON.parse(localStorage.getItem(STORAGE_KEYS.COWS) || '[]');
    localStorage.setItem(STORAGE_KEYS.MUDHOHI, JSON.stringify(defaultMudhohi(cows)));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MUSTAHIQ)) {
    localStorage.setItem(STORAGE_KEYS.MUSTAHIQ, JSON.stringify(defaultMustahiq));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PANITIA)) {
    localStorage.setItem(STORAGE_KEYS.PANITIA, JSON.stringify(defaultPanitia));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(defaultActivities));
  }
};

initializeLocalData();

// HELPER: GET AND SET FOR LOCAL STORAGE
const getLocal = <T>(key: string): T[] => {
  return JSON.parse(localStorage.getItem(key) || '[]') as T[];
};

const setLocal = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// DATABASE SERVICE
export const dbService = {
  // === CONFIG STATUS ===
  isUsingSupabase(): boolean {
    return isSupabaseConfigured();
  },

  // === COW CRUD ===
  async getCows(): Promise<Cow[]> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('cows').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data as unknown as Cow[];
      } catch (e) {
        console.warn('Supabase fetch cows failed, falling back to local storage', e);
      }
    }
    return getLocal<Cow>(STORAGE_KEYS.COWS);
  },

  async createCow(cow: Omit<Cow, 'id' | 'created_at' | 'updated_at'>): Promise<Cow> {
    const newCow: Cow = {
      ...cow,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('cows').insert([newCow]).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Cow;
      } catch (e) {
        console.warn('Supabase insert cow failed, falling back to local storage', e);
      }
    }

    const cows = getLocal<Cow>(STORAGE_KEYS.COWS);
    cows.unshift(newCow);
    setLocal(STORAGE_KEYS.COWS, cows);
    await this.logActivity(`Menambahkan sapi baru: ${newCow.cow_name}`, 'cow');
    return newCow;
  },

  async updateCow(id: string, updates: Partial<Cow>): Promise<Cow> {
    const updatedFields = { ...updates, updated_at: new Date().toISOString() };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('cows').update(updatedFields).eq('id', id).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Cow;
      } catch (e) {
        console.warn('Supabase update cow failed, using local storage', e);
      }
    }

    const cows = getLocal<Cow>(STORAGE_KEYS.COWS);
    const index = cows.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Cow not found');
    cows[index] = { ...cows[index], ...updatedFields };
    setLocal(STORAGE_KEYS.COWS, cows);

    if (updates.slaughter_status) {
      await this.logActivity(`Status sapi ${cows[index].cow_name} diperbarui ke: ${updates.slaughter_status.toUpperCase()}`, 'cow');
      // Trigger Notification Abstract (WhatsApp API structure placeholder)
      this.triggerWhatsAppNotification(cows[index].owner_group, cows[index].cow_name, updates.slaughter_status);
    }
    return cows[index];
  },

  async deleteCow(id: string): Promise<void> {
    if (this.isUsingSupabase()) {
      try {
        const { error } = await supabase.from('cows').delete().eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.warn('Supabase delete cow failed, using local storage', e);
      }
    }

    const cows = getLocal<Cow>(STORAGE_KEYS.COWS);
    const cow = cows.find((c) => c.id === id);
    const filtered = cows.filter((c) => c.id !== id);
    setLocal(STORAGE_KEYS.COWS, filtered);

    if (cow) {
      await this.logActivity(`Menghapus sapi: ${cow.cow_name}`, 'cow');
    }
  },

  // === MUDHOHI CRUD ===
  async getMudhohi(): Promise<Mudhohi[]> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mudhohi').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data as unknown as Mudhohi[];
      } catch (e) {
        console.warn('Supabase fetch mudhohi failed, falling back to local storage', e);
      }
    }
    return getLocal<Mudhohi>(STORAGE_KEYS.MUDHOHI);
  },

  async createMudhohi(mudhohi: Omit<Mudhohi, 'id' | 'created_at' | 'updated_at'>): Promise<Mudhohi> {
    const newMudhohi: Mudhohi = {
      ...mudhohi,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mudhohi').insert([newMudhohi]).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Mudhohi;
      } catch (e) {
        console.warn('Supabase insert mudhohi failed, using local storage', e);
      }
    }

    const mudhohis = getLocal<Mudhohi>(STORAGE_KEYS.MUDHOHI);
    mudhohis.unshift(newMudhohi);
    setLocal(STORAGE_KEYS.MUDHOHI, mudhohis);
    await this.logActivity(`Menilai Mudhohi baru: ${newMudhohi.full_name}`, 'mudhohi');
    return newMudhohi;
  },

  async updateMudhohi(id: string, updates: Partial<Mudhohi>): Promise<Mudhohi> {
    const updatedFields = { ...updates, updated_at: new Date().toISOString() };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mudhohi').update(updatedFields).eq('id', id).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Mudhohi;
      } catch (e) {
        console.warn('Supabase update mudhohi failed, using local storage', e);
      }
    }

    const mudhohis = getLocal<Mudhohi>(STORAGE_KEYS.MUDHOHI);
    const index = mudhohis.findIndex((val) => val.id === id);
    if (index === -1) throw new Error('Mudhohi not found');
    mudhohis[index] = { ...mudhohis[index], ...updatedFields };
    setLocal(STORAGE_KEYS.MUDHOHI, mudhohis);
    await this.logActivity(`Memperbarui profil Mudhohi: ${mudhohis[index].full_name}`, 'mudhohi');
    return mudhohis[index];
  },

  async deleteMudhohi(id: string): Promise<void> {
    if (this.isUsingSupabase()) {
      try {
        const { error } = await supabase.from('mudhohi').delete().eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.warn('Supabase delete mudhohi failed, using local storage', e);
      }
    }

    const mudhohis = getLocal<Mudhohi>(STORAGE_KEYS.MUDHOHI);
    const mudhohi = mudhohis.find((m) => m.id === id);
    const filtered = mudhohis.filter((m) => m.id !== id);
    setLocal(STORAGE_KEYS.MUDHOHI, filtered);

    if (mudhohi) {
      await this.logActivity(`Menghapus Mudhohi: ${mudhohi.full_name}`, 'mudhohi');
    }
  },

  // === MUSTAHIQ CRUD ===
  async getMustahiq(): Promise<Mustahiq[]> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mustahiq').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data as unknown as Mustahiq[];
      } catch (e) {
        console.warn('Supabase fetch mustahiq failed, falling back to local storage', e);
      }
    }
    return getLocal<Mustahiq>(STORAGE_KEYS.MUSTAHIQ);
  },

  async createMustahiq(mustahiq: Omit<Mustahiq, 'id' | 'created_at' | 'updated_at' | 'coupon_code'>): Promise<Mustahiq> {
    const list = getLocal<Mustahiq>(STORAGE_KEYS.MUSTAHIQ);

    // Filter by session to validate session limit rule (max 50 per session)
    const sessionCount = list.filter((m) => m.session_number === mustahiq.session_number).length;
    if (sessionCount >= 50) {
      throw new Error(`Sesi ${mustahiq.session_number} sudah penuh (maksimal 50 orang per sesi). Silakan pilih sesi lain.`);
    }

    // Auto generate sequential coupon
    const code = `QRN-${mustahiq.session_number}-${String(list.length + 1).padStart(3, '0')}`;

    const newMustahiq: Mustahiq = {
      ...mustahiq,
      id: generateUUID(),
      coupon_code: code,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mustahiq').insert([newMustahiq]).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Mustahiq;
      } catch (e) {
        console.warn('Supabase insert mustahiq failed, using local storage', e);
      }
    }

    list.unshift(newMustahiq);
    setLocal(STORAGE_KEYS.MUSTAHIQ, list);
    await this.logActivity(`Mustahiq terdaftar: ${newMustahiq.full_name} (${code})`, 'mustahiq');
    return newMustahiq;
  },

  async updateMustahiq(id: string, updates: Partial<Mustahiq>): Promise<Mustahiq> {
    const updatedFields = { ...updates, updated_at: new Date().toISOString() };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('mustahiq').update(updatedFields).eq('id', id).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Mustahiq;
      } catch (e) {
        console.warn('Supabase update mustahiq failed, using local storage', e);
      }
    }

    const list = getLocal<Mustahiq>(STORAGE_KEYS.MUSTAHIQ);
    const index = list.findIndex((m) => m.id === id);
    if (index === -1) throw new Error('Mustahiq tidak ditemukan');
    list[index] = { ...list[index], ...updatedFields };
    setLocal(STORAGE_KEYS.MUSTAHIQ, list);
    await this.logActivity(`Status mustahiq ${list[index].full_name} diperbarui`, 'mustahiq');
    return list[index];
  },

  async deleteMustahiq(id: string): Promise<void> {
    if (this.isUsingSupabase()) {
      try {
        const { error } = await supabase.from('mustahiq').delete().eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.warn('Supabase delete mustahiq failed, using local storage', e);
      }
    }

    const list = getLocal<Mustahiq>(STORAGE_KEYS.MUSTAHIQ);
    const item = list.find((m) => m.id === id);
    const filtered = list.filter((m) => m.id !== id);
    setLocal(STORAGE_KEYS.MUSTAHIQ, filtered);

    if (item) {
      await this.logActivity(`Menghapus mustahiq: ${item.full_name}`, 'mustahiq');
    }
  },

  // === COMMITTEE (PANITIA) CRUD ===
  async getPanitia(): Promise<Panitia[]> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('panitia').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data as unknown as Panitia[];
      } catch (e) {
        console.warn('Supabase fetch panitia failed, falling back to local storage', e);
      }
    }
    return getLocal<Panitia>(STORAGE_KEYS.PANITIA);
  },

  async createPanitia(panitia: Omit<Panitia, 'id' | 'created_at' | 'updated_at'>): Promise<Panitia> {
    const newPanitia: Panitia = {
      ...panitia,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('panitia').insert([newPanitia]).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Panitia;
      } catch (e) {
        console.warn('Supabase insert panitia failed, using local storage', e);
      }
    }

    const list = getLocal<Panitia>(STORAGE_KEYS.PANITIA);
    list.unshift(newPanitia);
    setLocal(STORAGE_KEYS.PANITIA, list);
    await this.logActivity(`Menambahkan panitia baru: ${newPanitia.full_name}`, 'panitia');
    return newPanitia;
  },

  async updatePanitia(id: string, updates: Partial<Panitia>): Promise<Panitia> {
    const updatedFields = { ...updates, updated_at: new Date().toISOString() };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('panitia').update(updatedFields).eq('id', id).select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as Panitia;
      } catch (e) {
        console.warn('Supabase update panitia failed, using local storage', e);
      }
    }

    const list = getLocal<Panitia>(STORAGE_KEYS.PANITIA);
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Panitia not found');
    list[index] = { ...list[index], ...updatedFields };
    setLocal(STORAGE_KEYS.PANITIA, list);
    await this.logActivity(`Memperbarui profil panitia: ${list[index].full_name}`, 'panitia');
    return list[index];
  },

  async deletePanitia(id: string): Promise<void> {
    if (this.isUsingSupabase()) {
      try {
        const { error } = await supabase.from('panitia').delete().eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.warn('Supabase delete panitia failed, using local storage', e);
      }
    }

    const list = getLocal<Panitia>(STORAGE_KEYS.PANITIA);
    const item = list.find((p) => p.id === id);
    const filtered = list.filter((p) => p.id !== id);
    setLocal(STORAGE_KEYS.PANITIA, filtered);

    if (item) {
      await this.logActivity(`Menghapus panitia: ${item.full_name}`, 'panitia');
    }
  },

  // === SETTINGS CRUD ===
  async getSettings(): Promise<QurbanSettings> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('settings').select('*').single();
        if (error) throw error;
        if (data) return data as unknown as QurbanSettings;
      } catch (e) {
        console.warn('Supabase fetch settings failed, falling back to local storage', e);
      }
    }
    const list = getLocal<QurbanSettings>(STORAGE_KEYS.SETTINGS);
    return list[0] || defaultSettings;
  },

  async updateSettings(updates: Partial<QurbanSettings>): Promise<QurbanSettings> {
    const updatedFields = { ...updates, updated_at: new Date().toISOString() };

    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('settings').update(updatedFields).eq('id', 'settings-global').select();
        if (error) throw error;
        if (data && data[0]) return data[0] as unknown as QurbanSettings;
      } catch (e) {
        console.warn('Supabase update settings failed, using local storage', e);
      }
    }

    const config = getLocal<QurbanSettings>(STORAGE_KEYS.SETTINGS);
    const current = config[0] || { ...defaultSettings };
    const next = { ...current, ...updatedFields };
    setLocal(STORAGE_KEYS.SETTINGS, [next]);
    await this.logActivity('Memperbarui pengaturan umum Qurban', 'settings');
    return next;
  },

  // === RECENT ACTIVITIES ===
  async getActivities(): Promise<ActivityLog[]> {
    if (this.isUsingSupabase()) {
      try {
        const { data, error } = await supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(20);
        if (error) throw error;
        if (data && data.length > 0) return data as unknown as ActivityLog[];
      } catch (e) {
        console.warn('Supabase activities failed, falling back to local storage', e);
      }
    }
    return getLocal<ActivityLog>(STORAGE_KEYS.ACTIVITIES).slice(0, 25);
  },

  async logActivity(message: string, module: ActivityLog['module']): Promise<void> {
    const log: ActivityLog = {
      id: generateUUID(),
      message,
      module,
      created_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase()) {
      try {
        await supabase.from('activities').insert([log]);
      } catch (e) {
        // Silent catch for log insert
      }
    }

    const list = getLocal<ActivityLog>(STORAGE_KEYS.ACTIVITIES);
    list.unshift(log);
    setLocal(STORAGE_KEYS.ACTIVITIES, list.slice(0, 50));
  },

  // === NOTIFICATION SYSTEM (WhatsApp Placholder Service) ===
  triggerWhatsAppNotification(groupName: string, cowName: string, status: string) {
    const twilioAccountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
    const twilioFrom = import.meta.env.VITE_TWILIO_FROM;

    const localMessage = `[WhatsApp Notif Gateway] Mengirim pesan ke group WA "${groupName}": Sapi Anda "${cowName}" telah diperbarui statusnya ke [${status.toUpperCase()}].`;
    console.log(localMessage);

    // This creates an abstraction pattern enabling easy swap to real API.
    // In production, you would trigger a server API or fetch to /api/whatsapp/send
    fetch('/api/whatsapp/send-placeholder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountSid: twilioAccountSid,
        fromNum: twilioFrom,
        recipient: groupName,
        message: `Assalamu'alaikum Wr Wb. Pemberitahuan Shohibul Qurban kelp. ${groupName}. Hewan qurban Anda: *${cowName}* saat ini sudah masuk tahap: *${status.toUpperCase()}*. Semoga berkah dan diterima di sisi Allah SWT. Amin. (Masjid Jami Al-Ihsan)`
      })
    }).catch(err => {
      // Catch because we run server API routes conditionally in dev sandbox
    });
  }
};
