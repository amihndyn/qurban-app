/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Mustahiq } from '../types';
import { useToast } from '../context/ToastContext';
import { 
  Plus, 
  Search, 
  Check, 
  QrCode, 
  MapPin, 
  Ticket, 
  Trash2, 
  Clock, 
  CheckCircle, 
  X, 
  Building,
  UserCheck,
  Zap,
  TicketPercent
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export const MustahiqComponent: React.FC = () => {
  const { toast } = useToast();

  const [mustahiqList, setMustahiqList] = useState<Mustahiq[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'all' | '1' | '2' | '3'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'waiting' | 'distributed'>('all');

  // Scanner Simulator / Quick Validation Desk
  const [couponInput, setCouponInput] = useState('');
  const [scannedMustahiq, setScannedMustahiq] = useState<Mustahiq | null>(null);

  // Modal Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formSession, setFormSession] = useState<number>(1);

  useEffect(() => {
    loadMustahiq();
  }, []);

  const loadMustahiq = async () => {
    setLoading(true);
    try {
      const res = await dbService.getMustahiq();
      setMustahiqList(res);
    } catch (err) {
      toast('Gagal memuat daftar mustahiq', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formAddress) {
      toast('Form pendaftaran harap diisi semua!', 'warning');
      return;
    }

    try {
      await dbService.createMustahiq({
        full_name: formName,
        address: formAddress,
        session_number: formSession,
        distribution_status: 'waiting',
      });
      toast('Kupon Mustahiq berhasil didaftarkan!', 'success');
      setIsModalOpen(false);
      
      // Reset form
      setFormName('');
      setFormAddress('');
      setFormSession(1);
      
      loadMustahiq();
    } catch (err: any) {
      toast(err.message || 'Gagal mendaftarkan mustahiq', 'error');
    }
  };

  const handleMarkDistributed = async (id: string, name: string) => {
    try {
      await dbService.updateMustahiq(id, { distribution_status: 'distributed' });
      toast(`Daging sukses diserahterimakan kepada: ${name}`, 'success');
      loadMustahiq();
      
      // If currently scanned, updated scanned too
      if (scannedMustahiq && scannedMustahiq.id === id) {
        setScannedMustahiq(prev => prev ? { ...prev, distribution_status: 'distributed' } : null);
      }
    } catch (err) {
      toast('Gagal memperbarui status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus kupon data Mustahiq ini?')) {
      try {
        await dbService.deleteMustahiq(id);
        toast('Data berhasil dihapus', 'success');
        if (scannedMustahiq && scannedMustahiq.id === id) {
          setScannedMustahiq(null);
        }
        loadMustahiq();
      } catch (err) {
        toast('Gagal menghapus', 'error');
      }
    }
  };

  // --- MANUAL QR / COUPON VALIDATOR LOOKUP ---
  const handleValidateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput) return;

    // Search for code matching inside local list
    const found = mustahiqList.find(
      (m) => m.coupon_code.toLowerCase().trim() === couponInput.toLowerCase().trim()
    );

    if (found) {
      setScannedMustahiq(found);
      toast(`KUPON VALID: Ditemukan atas nama ${found.full_name}`, 'success');
    } else {
      setScannedMustahiq(null);
      toast('KUPON TIDAK VALID atau tidak terdaftar!', 'error');
    }
  };

  // --- PRINT SINGLE PHYSICAL COUPON WITH RECEIPT  ---
  const printPhysicalCouponPdf = async (m: Mustahiq) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 110] // Thermal receipt style pocket card size
      });

      // Style background
      doc.setFillColor(245, 247, 248);
      doc.rect(2, 2, 76, 106, 'F');
      
      doc.setDrawColor(6, 78, 59);
      doc.setLineWidth(1);
      doc.rect(4, 4, 72, 102, 'S');

      // Title
      doc.setTextColor(6, 78, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Kupon Qurban 1447H', 40, 12, { align: 'center' });
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Masjid Raya Al-Ihsan', 40, 16, { align: 'center' });

      doc.setLineWidth(0.4);
      doc.line(7, 19, 73, 19);

      // Coupon Code
      doc.setTextColor(217, 119, 6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(m.coupon_code, 40, 27, { align: 'center' });

      // Session and queue rules
      doc.setTextColor(50, 55, 60);
      doc.setFontSize(9);
      doc.text(`Sesi: ${m.session_number}`, 40, 35, { align: 'center' });

      // Generate QR Code as local base64 onto PDF
      const qrData = `QURBAN-COUPON:${m.coupon_code}`;
      const base64Qr = await QRCode.toDataURL(qrData, { margin: 1, scale: 5 });
      doc.addImage(base64Qr, 'PNG', 20, 40, 40, 40);

      // Recipient details
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text(m.full_name, 40, 87, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(`Alamat: ${m.address.substring(0, 35)}`, 40, 92, { align: 'center' });

      // Footnote
      doc.setFontSize(6.5);
      doc.setTextColor(110, 120, 130);
      doc.text('Harap hadir tepat waktu sesuai dengan sesi Anda.', 40, 99, { align: 'center' });

      doc.save(`Kupon_${m.coupon_code}.pdf`);
      toast(`Kupon PDF berhasil diunduh untuk ${m.full_name}`, 'success');
    } catch (err) {
      toast('Gagal meng-export PDF kupon', 'error');
    }
  };

  // Filter application
  const filteredMustahiqs = mustahiqList.filter((m) => {
    const matchesSearch =
      m.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.coupon_code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSession = sessionFilter === 'all' || m.session_number === Number(sessionFilter);
    const matchesStatus = statusFilter === 'all' || m.distribution_status === statusFilter;

    return matchesSearch && matchesSession && matchesStatus;
  });

  // Calculate session capacities
  const getSessionCount = (sess: number) => {
    return mustahiqList.filter((m) => m.session_number === sess).length;
  };

  const getSessionDistributedCount = (sess: number) => {
    return mustahiqList.filter((m) => m.session_number === sess && m.distribution_status === 'distributed').length;
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Kupon & Pembagian Mustahiq</h2>
          <p className="text-xs text-slate-500 mt-1">
            Skema antrean penerima sedekah daging qurban. Setiap sesi dibatasi maksimal 50 jiwa guna memelihara ketertiban lingkungan.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1 bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 shadow-sm transition-all cursor-pointer align-middle max-w-max self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Daftarkan Mustahiq</span>
        </button>
      </div>

      {/* SESSION CAPACITY TIMELINES (Rule Auto Validation Visualizers) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[1, 2, 3].map((sess) => {
          const count = getSessionCount(sess);
          const distCount = getSessionDistributedCount(sess);
          const percent = Math.round((count / 50) * 100);

          return (
            <div key={sess} className="bg-white p-4 rounded-2xl border border-slate-150 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-slate-700">SESI {sess} (10:00 - 15:00)</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${percent >= 100 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>
                    {count}/50 Kupon
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${percent > 90 ? 'bg-red-500' : percent > 50 ? 'bg-amber-550 bg-amber-550 bg-amber-500' : 'bg-emerald-600'}`}
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex justify-between text-[10.5px] text-slate-400 font-medium">
                <span>Telah Ambil: <b>{distCount}</b></span>
                <span>Kuota Sisa: <b>{Math.max(0, 50 - count)}</b></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* GRID: LOOKUP VALIDADER COUPON DESK & CORE TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Validation Box (QR Coupon Verification Desk) */}
        <div className="lg:col-span-1 bg-slate-900 text-white p-5 rounded-2xl shadow-md border border-slate-950 h-fit space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1 px-1.5 bg-emerald-800 rounded text-emerald-100 text-xs font-mono font-bold">Desk</div>
            <h4 className="font-bold text-sm tracking-wide">Validasi Kupon QR</h4>
          </div>
          
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Scan QR Code di kupon penerima menggunakan scanner, atau ketikkan kode kupon mustahiq secara manual di bawah ini untuk verifikasi instan.
          </p>

          <form onSubmit={handleValidateCoupon} className="space-y-2">
            <div className="relative">
              <Ticket className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="cth: QRN-1-002"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-800 hover:bg-emerald-700 py-2.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Cek Status Kupon</span>
            </button>
          </form>

          {/* Scanned result dashboard layout */}
          {scannedMustahiq ? (
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3.5 transition-all">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <span className="text-[9.5px] font-bold text-amber-450 text-amber-400 uppercase tracking-widest block font-mono">
                    Mustahiq Verified
                  </span>
                  <h5 className="font-bold text-sm truncate text-white mt-0.5">{scannedMustahiq.full_name}</h5>
                </div>
                <span className="text-xs bg-emerald-900 border border-emerald-800 text-emerald-100 font-bold px-1.5 py-0.5 rounded font-mono">
                  Sesi {scannedMustahiq.session_number}
                </span>
              </div>

              <div className="text-[11px] text-slate-400 leading-snug">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />
                  <span className="truncate">{scannedMustahiq.address}</span>
                </div>
                <div className="mt-1 font-mono text-xs font-bold text-slate-300">
                  Kode: {scannedMustahiq.coupon_code}
                </div>
              </div>

              {scannedMustahiq.distribution_status === 'distributed' ? (
                <div className="bg-emerald-950/40 border border-emerald-900 text-emerald-450 p-2 rounded-lg flex items-center gap-2 text-xs font-mono justify-center text-emerald-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="font-bold">DAGING SUDAH DISERAHKAN</span>
                </div>
              ) : (
                <button
                  onClick={() => handleMarkDistributed(scannedMustahiq.id, scannedMustahiq.full_name)}
                  className="w-full bg-gradient-to-r from-emerald-700 to-emerald-800 hover:from-emerald-600 hover:to-emerald-750 text-white font-bold py-2 px-3 rounded-lg text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Serahkan Daging Sekarang</span>
                </button>
              )}
            </div>
          ) : (
            <div className="text-center p-6 border border-dashed border-slate-700 rounded-xl text-xs text-slate-500 italic">
              Masukkan kode kupon di atas untuk memproses antrean.
            </div>
          )}
        </div>

        {/* Core Table section layout (col-span-3) */}
        <div className="lg:col-span-3 space-y-4">
          {/* SEARCH FILTERS INLINE */}
          <div className="bg-white p-4 border border-slate-150 rounded-2xl flex flex-col md:flex-row items-center gap-3 shadow-sm">
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari mustahiq (nama, alamat, kode)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.8 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none"
              />
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={sessionFilter}
                onChange={(e: any) => setSessionFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl text-xs px-3 py-1.8 text-slate-650 cursor-pointer w-full md:w-auto"
              >
                <option value="all">Semua Sesi</option>
                <option value="1">Sesi 1</option>
                <option value="2">Sesi 2</option>
                <option value="3">Sesi 3</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e: any) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl text-xs px-3 py-1.8 text-slate-650 cursor-pointer w-full md:w-auto"
              >
                <option value="all">Semua Status</option>
                <option value="waiting">Menunggu Antre</option>
                <option value="distributed">Sudah Diserahkan</option>
              </select>
            </div>
          </div>

          {/* MAIN TABLE */}
          <div className="bg-white border border-slate-150 rounded-2xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-emerald-100 border-t-emerald-700 animate-spin mx-auto mb-3"></div>
                <span className="text-xs text-slate-500">Memuat berkas penerima qurban...</span>
              </div>
            ) : filteredMustahiqs.length === 0 ? (
              <div className="p-16 text-center">
                <div className="text-4xl text-slate-400 mb-3 block">🎟️</div>
                <h4 className="font-semibold text-slate-700">Daftar Penerima Kosong</h4>
                <p className="text-xs text-slate-400 mt-1">Belum ada data mustahiq terdaftar sesuai dengan kriteria filter.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10.5px] font-bold uppercase tracking-wider">
                      <th className="px-5 py-3">Penerima</th>
                      <th className="px-5 py-3">Kode Kupon</th>
                      <th className="px-5 py-3">Sesi Waktu</th>
                      <th className="px-5 py-3">Alamat</th>
                      <th className="px-5 py-3 text-center">Status Ambil</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredMustahiqs.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-slate-850 text-[13px]">{m.full_name}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-emerald-800 font-bold bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded text-[11px]">
                            {m.coupon_code}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-slate-600 font-medium">Sesi {m.session_number}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 max-w-[150px] truncate" title={m.address}>
                          {m.address}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`inline-flex items-center gap-1 font-bold tracking-wider uppercase px-2 py-0.5 rounded text-[9.5px] border ${
                            m.distribution_status === 'distributed'
                              ? 'bg-emerald-50 text-emerald-850 border-emerald-100'
                              : 'bg-amber-50 text-amber-800 border-amber-100 animate-pulse'
                          }`}>
                            {m.distribution_status === 'distributed' ? 'Telah Ambil' : 'Antre'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right space-x-1 whitespace-nowrap">
                          {m.distribution_status === 'waiting' && (
                            <button
                              onClick={() => handleMarkDistributed(m.id, m.full_name)}
                              title="Tandai Sudah Diserahkan"
                              className="p-1 px-2.5 bg-emerald-700 hover:bg-emerald-850 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Ambil</span>
                            </button>
                          )}

                          <button
                            onClick={() => printPhysicalCouponPdf(m)}
                            title="Unduh pdf kupon cetak"
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 rounded-lg transition-colors cursor-pointer inline-flex items-center"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDelete(m.id)}
                            title="Hapus Kupon Mustahiq"
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-150 rounded-lg transition-colors cursor-pointer inline-flex items-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* FORM MODAL: REGISTER MUSTAHIQ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-sm w-full relative z-10 overflow-hidden">
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wide">Pendaftaran Penerima Qurban</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap Penerima</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Contoh: Pak Slamet"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Pilihan Sesi Waktu Distribusi</label>
                <select
                  value={formSession}
                  onChange={(e) => setFormSession(Number(e.target.value))}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer text-slate-650"
                >
                  <option value={1}>Sesi 1 (10:00 - 11:30) - Kuota: {getSessionCount(1)}/50</option>
                  <option value={2}>Sesi 2 (13:00 - 14:00) - Kuota: {getSessionCount(2)}/50</option>
                  <option value={3}>Sesi 3 (14:15 - 15:30) - Kuota: {getSessionCount(3)}/50</option>
                </select>
                <span className="text-[10px] text-amber-600 block mt-1 leading-snug">
                  * Sistem akan otomatis menolak jika sesi yang dipilih melampaui limit 50 orang.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Alamat Domisili</label>
                <textarea
                  required
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full px-3.5 py-2.3 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                  placeholder="Gg. Madu Indah No. 4, RT 02/05..."
                />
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
                  Daftarkan Kupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
