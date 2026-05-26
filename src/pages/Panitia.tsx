/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Panitia } from '../types';
import { useToast } from '../context/ToastContext';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  ShieldAlert, 
  Phone, 
  IdCard, 
  Users, 
  Check, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export const PanitiaComponent: React.FC = () => {
  const { toast } = useToast();

  const [panitias, setPanitias] = useState<Panitia[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDivision, setFormDivision] = useState('Pemotongan');

  useEffect(() => {
    loadPanitia();
  }, []);

  const loadPanitia = async () => {
    setLoading(true);
    try {
      const res = await dbService.getPanitia();
      setPanitias(res);
    } catch (err) {
      toast('Gagal memuat daftar panitia', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormName('');
    setFormRole('');
    setFormPhone('');
    setFormDivision('Pemotongan');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Panitia) => {
    setEditingId(p.id);
    setFormName(p.full_name);
    setFormRole(p.role);
    setFormPhone(p.phone_number);
    setFormDivision(p.division);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus panitia ini?')) {
      try {
        await dbService.deletePanitia(id);
        toast('Data panitia dihapus', 'success');
        loadPanitia();
      } catch (err) {
        toast('Gagal menghapus data', 'error');
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formRole || !formPhone) {
      toast('Form harap dilengkapi!', 'warning');
      return;
    }

    try {
      const payload = {
        full_name: formName,
        role: formRole,
        phone_number: formPhone,
        division: formDivision,
      };

      if (editingId) {
        await dbService.updatePanitia(editingId, payload);
        toast('Data panitia successfully diperbarui', 'success');
      } else {
        await dbService.createPanitia(payload);
        toast('Panitia baru successfully ditambahkan!', 'success');
      }
      setIsModalOpen(false);
      loadPanitia();
    } catch (err) {
      toast('Gagal menyimpan data panitia', 'error');
    }
  };

  // --- GENERATE PRINTABLE A6 COMMITTEE ID CARD PDF ---
  const handlePrintIdCard = async (p: Panitia) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [100, 140], // Custom standard badge tag size
      });

      // Background card tint
      doc.setFillColor(6, 78, 59); // emerald 900
      doc.rect(0, 0, 100, 30, 'F');

      doc.setFillColor(255, 255, 255); // Outer frame white body
      doc.rect(0, 30, 100, 110, 'F');

      // ID Card border stroke trim
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(1.2);
      doc.rect(3, 3, 94, 134, 'S');

      // Mosque header text inside green stripe
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('PANITIA QURBAN 1447H', 50, 14, { align: 'center' });
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text('Masjid Raya Baiturrahman Jakarta', 50, 19, { align: 'center' });

      // ID Card Avatar simulation
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.rect(35, 36, 30, 35, 'FD');
      // Silhouette icon draw inside box
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(22);
      doc.text('👤', 50, 58, { align: 'center' });

      // Named descriptors
      doc.setTextColor(15, 23, 42); // slate 900
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14.5);
      doc.text(p.full_name, 50, 80, { align: 'center' });

      doc.setTextColor(217, 119, 6); // amber 600
      doc.setFontSize(10.5);
      doc.text(p.role, 50, 86, { align: 'center' });

      doc.setDrawColor(241, 245, 249);
      doc.line(10, 91, 90, 91);

      // Division badge visual
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Divisi Kerja:', 50, 97, { align: 'center' });

      doc.setTextColor(6, 78, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(p.division.toUpperCase(), 50, 103, { align: 'center' });

      // Embed identifying metadata QR
      const qrData = `QURBAN-PANITIA:${p.id}`;
      const base64Qr = await QRCode.toDataURL(qrData, { margin: 1, scale: 5 });
      doc.addImage(base64Qr, 'PNG', 38, 108, 24, 24);

      doc.save(`ID_Card_Panitia_${p.full_name.replace(/\s+/g, '_')}.pdf`);
      toast(`ID Card PDF sukses diunduh untuk ${p.full_name}`, 'success');
    } catch (err) {
      toast('Gagal memproses ekspor ID Card', 'error');
    }
  };

  const filteredPanitia = panitias.filter((p) => {
    return (
      p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone_number.includes(searchTerm) ||
      p.division.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Upper Header strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">SDM & Kepanitiaan Masjid</h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftar pengurus inti serta anggota operasional pemotongan hewan. Anda dapat memodifikasi penugasan role dan mencetak ID Card gantung fisik panitia.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 transition-all shadow-sm cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Panitia</span>
        </button>
      </div>

      {/* FILTER SEARCH INLINE */}
      <div className="bg-white p-4 border border-slate-150 rounded-2xl flex items-center gap-3 shadow-sm">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari panitia berdasarkan nama, tugas, divisi, atau nomor HP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* COMMITTEE DIRECTORY GRID */}
      {loading ? (
        <div className="p-12 text-center bg-white border border-slate-150 rounded-2xl shadow-sm">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-100 border-t-emerald-700 animate-spin mx-auto mb-3"></div>
          <span className="text-xs text-slate-500">Mengkoneksikan pringles panitia...</span>
        </div>
      ) : filteredPanitia.length === 0 ? (
        <div className="p-16 text-center bg-white border border-slate-150 rounded-2xl shadow-sm">
          <div className="text-4xl text-slate-400">📋</div>
          <h4 className="font-semibold text-slate-700 mt-3">Tidak Ada Data Panitia</h4>
          <p className="text-xs text-slate-400 mt-1">Silakan tambahkan pengurus baru atau sesuaikan filter pencarian.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPanitia.map((p) => (
            <div 
              key={p.id} 
              className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
            >
              {/* Card body content layout */}
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md text-emerald-800 bg-emerald-50 border border-emerald-100">
                      {p.division}
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-[15px] mt-2 tracking-tight leading-tight">{p.full_name}</h4>
                  </div>
                  {/* Avatar thumbnail badge */}
                  <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 font-mono text-xs shadow-inner">
                    {p.full_name.charAt(0)}
                  </div>
                </div>

                <div className="space-y-1 text-slate-600 text-[12px] font-medium font-sans">
                  <div className="text-amber-600 font-bold">{p.role}</div>
                  <div className="flex items-center gap-1.5 text-slate-450 mt-1 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{p.phone_number}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons row */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handlePrintIdCard(p)}
                  className="flex items-center gap-1 text-[11px] font-bold text-emerald-850 bg-emerald-50 hover:bg-emerald-100 p-2 px-3 rounded-lg border border-emerald-200 cursor-pointer"
                >
                  <IdCard className="w-3.5 h-3.5" />
                  <span>Cetak ID Card A6</span>
                </button>

                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleOpenEditModal(p)}
                    className="p-2 bg-slate-50 hover:bg-sky-50 text-slate-500 hover:text-sky-900 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="p-2 bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-900 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FORM MODAL: REGISTER / EDIT COMMITTEE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-sm w-full relative z-10 overflow-hidden">
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wide">
                {editingId ? 'Edit Data Panitia' : 'Registrasi Panitia Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap Panitia</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Contoh: Muhammad Al-Ghifari"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Jabatan / Role Kerja</label>
                <input
                  type="text"
                  required
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Contoh: Koordinator Penyembelihan atau Anggota"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nomor HP</label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-500 focus:ring-1 focus:ring-emerald-500"
                    placeholder="Contoh: 0812345"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Pilihan Divisi</label>
                  <select
                    value={formDivision}
                    onChange={(e) => setFormDivision(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer text-slate-650"
                  >
                    <option value="Pengurus Inti">Pengurus Inti</option>
                    <option value="Pemotongan">Pemotongan (Jagal & Kulit)</option>
                    <option value="Distribusi">Distribusi Kupon</option>
                    <option value="Humas & Logistik">Humas & Logistik</option>
                  </select>
                </div>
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
                  Simpan Panitia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
