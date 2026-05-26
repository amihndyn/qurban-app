/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Profile, Cow, Mudhohi, Mustahiq, Panitia, QurbanSettings, ActivityLog } from '../../types';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'> & { created_at?: string };
        Update: Partial<Omit<Profile, 'id'>> & { id?: string };
      };
      cows: {
        Row: Cow;
        Insert: Omit<Cow, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Cow, 'id'>>;
      };
      mudhohi: {
        Row: Mudhohi;
        Insert: Omit<Mudhohi, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Mudhohi, 'id'>>;
      };
      mustahiq: {
        Row: Mustahiq;
        Insert: Omit<Mustahiq, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Mustahiq, 'id'>>;
      };
      panitia: {
        Row: Panitia;
        Insert: Omit<Panitia, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Panitia, 'id'>>;
      };
      settings: {
        Row: QurbanSettings;
        Insert: Omit<QurbanSettings, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<QurbanSettings, 'id'>>;
      };
      activities: {
        Row: ActivityLog;
        Insert: Omit<ActivityLog, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<ActivityLog, 'id'>>;
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
