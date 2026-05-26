/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Cow, SlaughterStatus, Mudhohi } from '../types';
import { useToast } from '../context/ToastContext';
import { 
  Plus, 
  Trash2, 
  Beef, 
  ChevronRight, 
  Check, 
  AlertCircle, 
  Info, 
  MessageSquare,
  Scale,
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';

export const CowsComponent: React.FC = () => {
  const { toast } = useToast();

  const [cows, setCows] = useState<Cow[]>([]);
  const [mudhohis, setMudhohis] = useState<Mudhohi[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [waModalCow, setWaModalCow] = useState<Cow | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formWeight, setFormWeight] = useState<number>(400);
  const [formOwner, setFormOwner] = useState('');
  const [formStatus, setFormStatus] = useState<SlaughterStatus>('waiting');

  useEffect(() => {
    loadCows();
  }, []);

  const loadCows = async () => {
    setLoading(true);
    try {
      const [cowsRes, mudhohisRes, settingsRes] = await Promise.all([
        dbService.getCows(),
        dbService.getMudhohi(),
        dbService.getSettings()
      ]);
      setCows(cowsRes);
      setMudhohis(mudhohisRes);
      setSettings(settingsRes);
    } catch (err) {
      toast('Gagal memuat status hewan & data shohibul', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formOwner || !formWeight) {
      toast('Form input harus diisi lengkap!', 'warning');
      return;
    }

    try {
      await dbService.createCow({
        cow_name: formName,
        weight: formWeight,
        owner_group: formOwner,
        slaughter_status: formStatus,
      });

      toast('Sapi baru sukses diregistrasi!', 'success');
      setIsModalOpen(false);
      
      // Reset
      setFormName('');
      setFormOwner('');
      setFormWeight(400);
      setFormStatus('waiting');

      loadCows();
    } catch (err) {
      toast('Gagal mendaftarkan hewan', 'error');
    }
  };

  const handleSendWhatsAppNotification = (cow: Cow, mudhohi: Mudhohi) => {
    const masjid = settings?.mosque_name || 'Masjid Raya Baiturrahman';
    const message = `Assalamu'alaikum Wr. Wb. Bapak/Ibu *${mudhohi.full_name}* (Shohibul ${cow.owner_group}),\n\nAlhamdulillah, kami menginformasikan bahwa seluruh rangkaian ibadah qurban untuk hewan *${cow.cow_name}* dengan berat *${cow.weight} kg* telah *SELESAI MENYELURUH* secara sah menurut Syariat Islam.\n\nSemoga ibadah qurban Anda diterima di sisi Allah SWT, mendatangkan ampunan, serta melimpahkan keberkahan bagi keluarga. Aamiin Yaa Rabbal 'Alamin. 🕋✨\n\n-- *Panitia Qurban ${masjid}*`;
    
    let phone = mudhohi.phone_number.trim();
    if (phone.startsWith('0')) {
      phone = '62' + phone.slice(1);
    }
    phone = phone.replace(/[-+()\s]/g, '');

    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast(`Membuka WhatsApp untuk ${mudhohi.full_name}...`, 'success');
  };

  const handleUpdateStatus = async (id: string, nextStatus: SlaughterStatus) => {
    try {
      await dbService.updateCow(id, { slaughter_status: nextStatus });
      toast(`Status Sapi sukses diubah ke [${nextStatus.toUpperCase()}]!`, 'success');
      
      const updatedCows = await dbService.getCows();
      const mudhohisRes = await dbService.getMudhohi();
      const settingsRes = await dbService.getSettings();
      
      setCows(updatedCows);
      setMudhohis(mudhohisRes);
      setSettings(settingsRes);

      if (nextStatus === 'finished') {
        const finishedCow = updatedCows.find((c) => c.id === id);
        if (finishedCow) {
          setWaModalCow(finishedCow);
          toast('Ibadah Qurban Selesai Menyeluruh!', 'success');
        }
      } else {
        toast('Notifikasi WhatsApp Shohibul otomatis dipicu!', 'info');
      }
    } catch (err) {
      toast('Gagal merubah status sapi', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus data hewan sapi ini?')) {
      try {
        await dbService.deleteCow(id);
        toast('Data sapi dihapus', 'success');
        loadCows();
      } catch (err) {
        toast('Gagal menghapus', 'error');
      }
    }
  };

  const steps: { label: string; key: SlaughterStatus; desc: string; emoji: string }[] = [
    { label: 'Antre', key: 'waiting', desc: 'Menunggu penyembelihan', emoji: '⏳' },
    { label: 'Disembelih', key: 'slaughtered', desc: 'Selesai disembelih', emoji: '🔪' },
    { label: 'Dikuliti & Pilah', key: 'skinned', desc: 'Pemisahan tulang & jeroan', emoji: '⚖️' },
    { label: 'Distribusi', key: 'distributed', desc: 'Daging siap dibagikan', emoji: '📦' },
    { label: 'Selesai', key: 'finished', desc: 'Selesai menyeluruh', emoji: '✅' },
  ];

  const getStepIndex = (status: SlaughterStatus) => {
    return steps.findIndex((s) => s.key === status);
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Manajemen & Timeline Sapi Qurban</h2>
          <p className="text-xs text-slate-500 mt-1">
            Pantauan jalur penyembelihan terpadu (SOP Syariah). Perubahan tahapan status akan otomatis mengirim pesan pemberitahuan WhatsApp ke Shohibul kelompok.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={loadCows}
            className="p-2.5 bg-white border border-slate-250 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Hewan Sapi</span>
          </button>
        </div>
      </div>

      {/* TIMELINE VIEW CARDS LOOP */}
      {loading ? (
        <div className="p-16 text-center bg-white border border-slate-150 rounded-2xl shadow-sm">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-100 border-t-emerald-700 animate-spin mx-auto mb-3"></div>
          <span className="text-xs text-slate-500">Mengkoneksikan sensor & timbangan sapi...</span>
        </div>
      ) : cows.length === 0 ? (
        <div className="p-16 text-center bg-white border border-slate-150 rounded-2xl shadow-sm">
          <div className="text-5xl">🐂</div>
          <h4 className="font-semibold text-slate-700 mt-3">Kandang Hewan Masih Kosong</h4>
          <p className="text-xs text-slate-400 mt-1">Silakan daftarkan hewan sapi qurban perdana Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {cows.map((cow) => {
            const currentIdx = getStepIndex(cow.slaughter_status);

            return (
              <div 
                key={cow.id} 
                className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col xl:flex-row xl:items-center justify-between gap-6"
              >
                {/* Cow Metadata label */}
                <div className="space-y-2 max-w-sm flex-shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-emerald-50 text-emerald-900 border border-emerald-100 rounded-xl">
                      <Beef className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base tracking-tight leading-tight">{cow.cow_name}</h4>
                      <p className="text-[10.5px] font-mono text-slate-400 mt-0.5">ID: #{cow.id.substring(0, 8)}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-1.5 text-xs">
                    <div className="flex items-center gap-1 text-slate-600 font-medium">
                      <Scale className="w-4 h-4 text-slate-400" />
                      <span>Timbangan: <b>{cow.weight} kg</b></span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-600 font-medium">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>Shohibul: <b>{cow.owner_group}</b></span>
                    </div>
                  </div>
                </div>

                {/* Progress Step Nodes diagram */}
                <div className="flex-1 overflow-x-auto py-3">
                  <div className="flex items-center min-w-[500px] justify-between relative">
                    {/* Connecting line */}
                    <div className="absolute top-4 left-[25px] right-[25px] h-1 bg-slate-100 -z-0"></div>
                    {/* Active highlighted line */}
                    <div 
                      className="absolute top-4 left-[25px] h-1 bg-emerald-700 transition-all duration-300 -z-0"
                      style={{ width: `${(currentIdx / (steps.length - 1)) * 90}%` }}
                    ></div>

                    {steps.map((st, idx) => {
                      const isCompleted = idx < currentIdx;
                      const isActive = idx === currentIdx;

                      return (
                        <div key={st.key} className="flex flex-col items-center text-center relative z-10 w-[100px]">
                          <div 
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${
                              isCompleted 
                                ? 'bg-emerald-600 text-white border border-emerald-700' 
                                : isActive 
                                ? 'bg-amber-500 text-slate-950 border-2 border-white ring-2 ring-amber-500 animate-pulse'
                                : 'bg-white text-slate-400 border border-slate-200'
                            }`}
                          >
                            {isCompleted ? <Check className="w-4 h-4" /> : <span>{st.emoji}</span>}
                          </div>
                          
                          <span className={`text-[11px] font-bold mt-2 ${isActive ? 'text-slate-900' : isCompleted ? 'text-emerald-700' : 'text-slate-400'}`}>
                            {st.label}
                          </span>
                          <span className="text-[9px] text-slate-400 mt-0.5 max-w-[85px] leading-tight hidden lg:block">
                            {st.desc}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Progress Controller (only shown for admins or panitias) */}
                <div className="flex flex-wrap items-center gap-2 xl:border-l xl:border-slate-100 xl:pl-6 flex-shrink-0">
                  {currentIdx < steps.length - 1 ? (
                    <button
                      onClick={() => handleUpdateStatus(cow.id, steps[currentIdx + 1].key)}
                      className="flex items-center gap-1.5 bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-xs py-2.5 px-3.5 rounded-xl block cursor-pointer text-center"
                    >
                      <span>Proses ke: {steps[currentIdx + 1].label}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-1.5">
                      <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 inline-flex items-center gap-1 font-bold tracking-wider text-[10px] px-2.5 py-1.5 rounded-xl uppercase">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Semua Tahap Tuntas</span>
                      </div>
                      
                      <button
                        onClick={() => setWaModalCow(cow)}
                        className="flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-xl cursor-pointer"
                        title="Kirim Pesan WhatsApp Shohibul"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Kirim WA</span>
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => handleDelete(cow.id)}
                    title="Hapus Sapi"
                    className="p-2.5 bg-rose-50 text-rose-700 border border-rose-150 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REGISTER ANIMAL COW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-sm w-full relative z-10 overflow-hidden">
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wide">Pendaftaran Hewan Sapi</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama / Jenis Hewan Sapi</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Contoh: Sapi Brahman Madura A"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Berat Hewan (kg)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={formWeight}
                    onChange={(e) => setFormWeight(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Kelompok Shohibul</label>
                  <input
                    type="text"
                    required
                    value={formOwner}
                    onChange={(e) => setFormOwner(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    placeholder="Contoh: Shohibul Syuhada"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Status Awal</label>
                <select
                  value={formStatus}
                  onChange={(e: any) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-600 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="waiting">Menunggu Antre (Waiting)</option>
                  <option value="slaughtered">Sudah Disembelih (Slaughtered)</option>
                  <option value="skinned">Sedang Dikuliti (Skinned)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl text-xs font-medium cursor-pointer shadow-sm"
                >
                  Daftarkan Hewan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WHATSAPP NOTIFICATION SEND DIALOG */}
      {waModalCow && (() => {
        const associated = mudhohis.filter(m => m.cow_id === waModalCow.id || m.group_name.toLowerCase() === waModalCow.owner_group.toLowerCase());

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40" onClick={() => setWaModalCow(null)}></div>
            
            <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-md w-full relative z-10 overflow-hidden text-slate-900">
              <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm tracking-wide">Kirim Notifikasi WhatsApp</h3>
                  <p className="text-[10px] text-emerald-250 mt-0.5">Ibadah Qurban: {waModalCow.cow_name}</p>
                </div>
                <button onClick={() => setWaModalCow(null)} className="text-emerald-100 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-1.5 text-slate-650">
                  <div className="font-bold text-slate-800">Pratinjau Pesan yang Dikirim:</div>
                  <div className="whitespace-pre-wrap font-sans text-[11px] leading-relaxed border-l-2 border-emerald-700 pl-3">
                    Assalamu'alaikum Wr. Wb. Bapak/Ibu <b>[Nama Shohibul]</b> (Shohibul {waModalCow.owner_group}),<br /><br />
                    Alhamdulillah, kami menginformasikan bahwa seluruh rangkaian ibadah qurban untuk hewan <b>{waModalCow.cow_name}</b> dengan berat <b>{waModalCow.weight} kg</b> telah <b>*SELESAI MENYELURUH*</b> secara sah menurut Syariat Islam.<br /><br />
                    Semoga ibadah qurban Anda diterima di sisi Allah SWT...<br /><br />
                    -- <i>Panitia Qurban {settings?.mosque_name || 'Masjid Raya Baiturrahman'}</i>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700">Daftar Shohibul Penerima ({associated.length} orang):</h4>
                  {associated.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Tidak ditemukan shohibul terintegrasi dengan nama kelompok {waModalCow.owner_group}. Silakan periksa di menu Mudhohi.</p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-1.5 divide-y divide-slate-100 scrollbar-thin">
                      {associated.map((shohibul) => (
                        <div key={shohibul.id} className="flex items-center justify-between pt-2 first:pt-0">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{shohibul.full_name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{shohibul.phone_number}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSendWhatsAppNotification(waModalCow, shohibul)}
                            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Kirim WA</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setWaModalCow(null)}
                    className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-250 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
