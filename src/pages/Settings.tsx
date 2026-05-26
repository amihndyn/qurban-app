/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { QurbanSettings } from '../types';
import { useToast } from '../context/ToastContext';
import { 
  Settings, 
  Save, 
  Building, 
  Coins, 
  Calendar, 
  Upload, 
  Trash2, 
  Lock, 
  Database,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export const SettingsComponent: React.FC = () => {
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [qurbanYear, setQurbanYear] = useState<number>(1447);
  const [contributionPrice, setContributionPrice] = useState<number>(3500000);
  const [mosqueName, setMosqueName] = useState('Masjid Raya Baiturrahman');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await dbService.getSettings();
      setQurbanYear(res.qurban_year);
      setContributionPrice(res.contribution_price);
      setMosqueName(res.mosque_name);
      setLogoUrl(res.logo_url);
    } catch (err) {
      toast('Gagal memuat pengaturan global', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qurbanYear || !contributionPrice || !mosqueName) {
      toast('Form harap lengkap diisi!', 'warning');
      return;
    }

    try {
      await dbService.updateSettings({
        qurban_year: qurbanYear,
        contribution_price: contributionPrice,
        mosque_name: mosqueName,
        logo_url: logoUrl,
      });

      toast('Pengaturan Umum Qurban sukses diperbarui!', 'success');
      toast('Perubahan akan langsung terasa di dashboard & cetakan laporan.', 'info');
      
      // Force reload layout or trigger small callback
      setTimeout(() => {
        window.location.reload(); // Refresh fully to re-trigger layout updates universally
      }, 1000);
    } catch (err) {
      toast('Gagal meng-apdet pengaturan', 'error');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read to base64 for persistent caching local simulation or cloud
    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = evt.target?.result as string;
      setLogoUrl(base64);
      toast('Logo berhasil diunggah secara lokal. Klik "Simpan Pengaturan" untuk menyimpan.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleClearLogo = () => {
    setLogoUrl(null);
    toast('Logo dihapus', 'info');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 w-1/4 rounded-md animate-pulse"></div>
        <div className="h-96 bg-slate-200 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header banner */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Pengaturan Sistem Qurban</h2>
        <p className="text-xs text-slate-500 mt-1">
          Konfigurasi tahun Hijriah aktif, patokan iuran kambing / patungan sapi per-jiwa, profil DKM, serta logo cetakan kwitansi.
        </p>
      </div>

      <div className="bg-white border border-slate-150 rounded-2xl shadow-sm overflow-hidden">
        {/* Banner header visual */}
        <div className="bg-emerald-900 text-white p-5 flex items-center gap-3">
          <Settings className="w-5 h-5 text-emerald-300 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-sm leading-tight">Konfigurasi Masjid Raya Baiturrahman</h4>
            <p className="text-[10.5px] text-emerald-200">Seluruh parameter bersifat persisten demi validitas pendaftaran.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5">
          {/* Grid fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Tahun Qurban (Hijriah)</span>
              </label>
              <input
                type="number"
                required
                min={1400}
                max={1600}
                value={qurbanYear}
                onChange={(e) => setQurbanYear(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-slate-400" />
                <span>Rujukan Iuran Per Sapi (IDR)</span>
              </label>
              <input
                type="number"
                required
                min={500000}
                value={contributionPrice}
                onChange={(e) => setContributionPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <span>Nama Masjid / Musholla Resmi</span>
            </label>
            <input
              type="text"
              required
              value={mosqueName}
              onChange={(e) => setMosqueName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
              placeholder="Contoh: Masjid Raya Baiturrahman Jakarta"
            />
          </div>

          {/* Logo Upload (Storage abstraction component list) */}
          <div className="border-t border-slate-100 pt-5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Logo Masjid (Format Kwitansi / ID Card)
            </label>
            
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-100 border border-slate-150 rounded-xl flex items-center justify-center font-bold text-slate-400 overflow-hidden text-xs relative shadow-inner">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo Preview" className="w-full h-full object-cover" />
                ) : (
                  <span>🕌</span>
                )}
              </div>

              <div className="flex-1 flex gap-2">
                <label className="flex items-center gap-1.5 bg-sky-50 text-sky-900 border border-sky-200 font-semibold text-xs px-3.5 py-2 rounded-xl hover:bg-sky-100 transition-all cursor-pointer shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={handleClearLogo}
                    className="p-2 border border-rose-200 text-rose-750 bg-rose-50 hover:bg-rose-100 rounded-xl text-xs transition-colors cursor-pointer"
                    title="Hapus Logo"
                  >
                    <Trash2 className="w-4 h-4 text-rose-700" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Settings actions footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-600" /> Storage Mode: persistent
            </span>

            <button
              type="submit"
              className="flex items-center gap-1.5 bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all float-right"
            >
              <Save className="w-3.5 h-3.5 text-emerald-200" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
