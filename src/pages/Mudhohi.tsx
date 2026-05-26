/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Mudhohi, Cow, PaymentStatus } from '../types';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Trash2, 
  Edit3, 
  FileText, 
  Clock, 
  CheckCircle, 
  QrCode, 
  Coins, 
  Building,
  ArrowUpDown,
  X,
  Printer
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export const MudhohiComponent: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [mudhohiList, setMudhohiList] = useState<Mudhohi[]>([]);
  const [cows, setCows] = useState<Cow[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [cowFilter, setCowFilter] = useState<string>('all');

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formGroup, setFormGroup] = useState('');
  const [formCowId, setFormCowId] = useState('');
  const [formStatus, setFormStatus] = useState<PaymentStatus>('paid');

  // QR Modal State
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedMudhohi, setSelectedMudhohi] = useState<Mudhohi | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mList, cList] = await Promise.all([
        dbService.getMudhohi(),
        dbService.getCows(),
      ]);
      setMudhohiList(mList);
      setCows(cList);
    } catch (err) {
      toast('Gagal memuat data mudhohi', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormGroup('');
    setFormCowId(cows[0]?.id || '');
    setFormStatus('paid');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (m: Mudhohi) => {
    setEditingId(m.id);
    setFormName(m.full_name);
    setFormPhone(m.phone_number);
    setFormAddress(m.address);
    setFormGroup(m.group_name);
    setFormCowId(m.cow_id || '');
    setFormStatus(m.payment_status);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Apakah Anda yakin menghapus shohibul qurban (mudhohi) ini?')) {
      try {
        await dbService.deleteMudhohi(id);
        toast('Data mudhohi berhasil dihapus', 'success');
        loadData();
      } catch (err) {
        toast('Gagal menghapus data', 'error');
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone || !formAddress || !formGroup) {
      toast('Form harap diisi lengkap!', 'warning');
      return;
    }

    try {
      const payload = {
        full_name: formName,
        phone_number: formPhone,
        address: formAddress,
        group_name: formGroup,
        cow_id: formCowId || null,
        payment_status: formStatus,
      };

      if (editingId) {
        await dbService.updateMudhohi(editingId, payload);
        toast('Profile Mudhohi sukses diperbarui!', 'success');
      } else {
        await dbService.createMudhohi(payload);
        toast('Mudhohi baru berhasil terdaftar', 'success');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      toast('Gagal menyimpan data', 'error');
    }
  };

  // --- COMPUTE QR ---
  const handleShowQr = async (m: Mudhohi) => {
    try {
      setSelectedMudhohi(m);
      const textToQr = `QURBAN-MUDHOHI:${m.id}\nNama:${m.full_name}\nKelompok:${m.group_name}\nStatus:${m.payment_status.toUpperCase()}`;
      const dataUrl = await QRCode.toDataURL(textToQr, { scale: 6 });
      setQrDataUrl(dataUrl);
      setQrModalOpen(true);
    } catch (err) {
      toast('Gagal meng-generate QR Code', 'error');
    }
  };

  // --- IMPORT EXCEL ---
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json<any>(worksheet);

        if (rawJson.length === 0) {
          toast('Format file excel kosong atau tidak teratur', 'warning');
          return;
        }

        let importedCount = 0;
        for (const row of rawJson) {
          const name = row['Nama Lengkap'] || row['Nama'] || row['full_name'];
          const phone = String(row['Telepon'] || row['phone_number'] || '0812');
          const address = row['Alamat'] || row['address'] || 'DKI Jakarta';
          const group = row['Kelompok'] || row['group_name'] || 'Kelompok Umum';
          const status = (row['Status Pembayaran'] || row['payment_status'] || 'paid').toLowerCase() === 'paid' ? 'paid' : 'unpaid';

          if (name) {
            await dbService.createMudhohi({
              full_name: name,
              phone_number: phone,
              address: address,
              group_name: group,
              cow_id: cows[0]?.id || null,
              payment_status: status as PaymentStatus,
            });
            importedCount++;
          }
        }

        toast(`Sukses mengimpor ${importedCount} shohibul qurban!`, 'success');
        loadData();
      } catch (err) {
        toast('Gagal membaca file excel', 'error');
      }
    };
    reader.readAsBinaryString(file);
  };

  // --- EXPORT EXCEL ---
  const handleExportExcel = () => {
    try {
      const formatted = mudhohiList.map((m, idx) => {
        const linkedCow = cows.find((c) => c.id === m.cow_id);
        return {
          No: idx + 1,
          'Nama Lengkap': m.full_name,
          'Nomor HP': m.phone_number,
          'Alamat Rumah': m.address,
          'Kelompok Iuran': m.group_name,
          'Kombinasi Sapi': linkedCow ? linkedCow.cow_name : 'Belum dihubungkan',
          'Status Pembayaran': m.payment_status === 'paid' ? 'LUNAS (PAID)' : 'BELUM LUNAS'
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(formatted);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar Mudhohi 1447H');
      XLSX.writeFile(workbook, 'Data_Mudhohi_Qurban_1447H.xlsx');
      toast('File Excel berhasil diunduh.', 'success');
    } catch (e) {
      toast('Gagal mengekspor file Excel', 'error');
    }
  };

  // --- EXPORT PDF CERTIFICATE ---
  const handlePrintCertificate = (m: Mudhohi) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      // Gold-emerald themed Certificate border
      doc.setFillColor(6, 78, 59); // Emerald-900 background tint edges
      doc.rect(5, 5, 287, 200, 'F');
      
      doc.setFillColor(255, 255, 255); // Inner pure white space
      doc.rect(10, 10, 277, 190, 'F');

      doc.setDrawColor(217, 119, 6); // Elegant amber border trim
      doc.setLineWidth(1.5);
      doc.rect(14, 14, 269, 182, 'S');

      // Top Header
      doc.setTextColor(6, 78, 59);
      doc.setFont('times', 'bold');
      doc.setFontSize(28);
      doc.text('SERTIFIKAT PENGHARGAAN', 148, 45, { align: 'center' });

      doc.setTextColor(100, 110, 120);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(14);
      doc.text('Diberikan kepada Shohibul Qurban:', 148, 58, { align: 'center' });

      // Mudhohi Name with display size
      doc.setTextColor(217, 119, 6); // Gold text for Name
      doc.setFont('times', 'bold');
      doc.setFontSize(24);
      doc.text(m.full_name, 148, 78, { align: 'center' });

      // Body text
      doc.setTextColor(40, 45, 50);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.text(
        `Atas penyerahan dan kepercayaan hewan qurban pada tahun Hijriah 1447H / 2026M.`,
        148,
        96,
        { align: 'center' }
      );
      doc.text(
        `Semoga ibadah qurban ini diterima oleh Allah SWT, mendatangkan berkah yang melimpah,`,
        148,
        104,
        { align: 'center' }
      );
      doc.text(
        `serta menjadi pembersih harta dan penyambung tali silaturahim bagi sesama umat. Amin.`,
        148,
        112,
        { align: 'center' }
      );

      // Detail table summary content
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`Kelompok Iuran: ${m.group_name}`, 148, 128, { align: 'center' });
      const linkedCow = cows.find((c) => c.id === m.cow_id);
      doc.text(`Alokasi Hewan: ${linkedCow ? linkedCow.cow_name : 'Sapi Umum'}`, 148, 135, { align: 'center' });

      // Footer signatures
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('Jakarta, 10 Dzulhijjah 1447 H', 60, 160);
      doc.text('Ketua Panitia Qurban,', 60, 166);
      doc.line(40, 186, 110, 186);
      doc.setFont('helvetica', 'bold');
      doc.text('Ahmad Fauzi, M.Ag', 55, 192);

      doc.setFont('helvetica', 'normal');
      doc.text('Ketua DKM Baiturrahman,', 220, 166, { align: 'center' });
      doc.line(185, 186, 255, 186);
      doc.setFont('helvetica', 'bold');
      doc.text('H. Syarifuddin', 220, 192, { align: 'center' });

      // Save file
      doc.save(`Sertifikat_Qurban_${m.full_name.replace(/\s+/g, '_')}.pdf`);
      toast(`Sertifikat PDF sukses di-generate untuk: ${m.full_name}`, 'success');
    } catch (err) {
      toast('Gagal mengekspor PDF', 'error');
    }
  };

  // Filter and searches combined
  const filteredMudhohis = mudhohiList.filter((m) => {
    const matchesSearch =
      m.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.phone_number.includes(searchTerm) ||
      m.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.group_name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || m.payment_status === statusFilter;
    const matchesCow = cowFilter === 'all' || m.cow_id === cowFilter;

    return matchesSearch && matchesStatus && matchesCow;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Daftar Shohibul Qurban (Mudhohi)</h2>
          <p className="text-xs text-slate-500 mt-1">
            Data jamaah yang berpartisipasi qurban tahun {cows[0] ? '1447H' : 'aktif'}. Anda dapat mengimpor / mengekspor Excel, generate kartu kwitansi, dan sertifikat PDF digital.
          </p>
        </div>
        
        {/* Actions Button Row */}
        <div className="flex flex-wrap items-center gap-2">
          {/* File input clicker wrapper for import Excel */}
          <label className="flex items-center gap-1.5 bg-sky-50 text-sky-900 border border-sky-200 font-semibold text-xs px-3.5 py-2.5 rounded-xl hover:bg-sky-100 transition-all cursor-pointer shadow-sm">
            <Upload className="w-3.5 h-3.5" />
            <span>Impor Excel</span>
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleImportExcel}
              className="hidden"
            />
          </label>

          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 bg-slate-50 text-slate-800 border border-slate-250 font-semibold text-xs px-3.5 py-2.5 rounded-xl hover:bg-slate-100 transition-all cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 bg-emerald-950 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Daftar Shohibul</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white p-4 border border-slate-150 rounded-2xl flex flex-col md:flex-row items-center gap-3 shadow-sm">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari mudhohi (nama, telepon, kelompok, alamat)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>

        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-2.5">
          {/* Payment Status Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
            <select
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl text-xs px-3 py-2 text-slate-650 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="paid">Lunas (Paid)</option>
              <option value="unpaid">Belum Lunas</option>
            </select>
          </div>

          {/* Sapi Linked Filter */}
          <select
            value={cowFilter}
            onChange={(e) => setCowFilter(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl text-xs px-3 py-2 text-slate-650 cursor-pointer"
          >
            <option value="all">Semua Sapi</option>
            {cows.map((c) => (
              <option key={c.id} value={c.id}>
                {c.cow_name} ({c.owner_group})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CORE MUDHOHI TABLE LAYOUT */}
      <div className="bg-white border border-slate-150 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-emerald-100 border-t-emerald-700 animate-spin mx-auto mb-3"></div>
            <span className="text-xs text-slate-500">Memuat berkas shohibul qurban...</span>
          </div>
        ) : filteredMudhohis.length === 0 ? (
          <div className="p-16 text-center">
            <div className="text-4xl">👥</div>
            <h4 className="font-semibold text-slate-700 mt-3">Tidak Ada Data Shohibul</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Silakan daftarkan mudhohi baru atau ubah filter pencarian Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10.5px] font-bold uppercase tracking-wider">
                  <th className="px-5 py-3.5">Nama Shohibul (Mudhohi)</th>
                  <th className="px-5 py-3.5">No. Telepon & Alamat</th>
                  <th className="px-5 py-3.5">Iuran Kelompok</th>
                  <th className="px-5 py-3.5">Alokasi Hewan</th>
                  <th className="px-5 py-3.5 text-center">Administrasi</th>
                  <th className="px-5 py-3.5 text-right">Aksi Operasional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMudhohis.map((m) => {
                  const linkedCow = cows.find((c) => c.id === m.cow_id);

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 text-[13.5px]">{m.full_name}</div>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 inline-block">ID: #{m.id.substring(0, 8)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-slate-700 font-mono">{m.phone_number}</div>
                        <div className="text-[10.5px] text-slate-450 truncate max-w-[200px] mt-0.5">{m.address}</div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        <span className="flex items-center gap-1">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                          {m.group_name}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {linkedCow ? (
                          <div>
                            <span className="bg-emerald-50 text-emerald-900 border border-emerald-100 font-bold px-2 py-0.5 rounded text-[10px]">
                              {linkedCow.cow_name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Belum dihubungkan</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 font-bold tracking-wider uppercase px-2 py-0.5 rounded text-[9.5px] border ${
                          m.payment_status === 'paid'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                            : 'bg-rose-50 text-rose-800 border-rose-100'
                        }`}>
                          {m.payment_status === 'paid' ? 'LUNAS' : 'Belum Lunas'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleShowQr(m)}
                          title="Generate QR Code"
                          className="p-1.5 bg-slate-50 text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer inline-flex items-center"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handlePrintCertificate(m)}
                          title="Generate Sertifikat Qurban PDF"
                          className="p-1.5 bg-emerald-50 text-emerald-950 border border-emerald-150 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer inline-flex items-center"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleOpenEditModal(m)}
                          title="Edit Mudhohi"
                          className="p-1.5 bg-sky-50 text-sky-900 border border-sky-150 rounded-lg hover:bg-sky-100 transition-colors cursor-pointer inline-flex items-center"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDelete(m.id)}
                          title="Hapus Mudhohi"
                          className="p-1.5 bg-rose-50 text-rose-800 border border-rose-150 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer inline-flex items-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL FORM: ADD / EDIT MUDHOHI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-md w-full relative z-10 overflow-hidden">
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wide">
                {editingId ? 'Edit Data Shohibul Qurban' : 'Pendaftaran Shohibul Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Contoh: Haji Ahmad Syukron"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">HP / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    placeholder="Contoh: 0812345678"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Kelompok Iuran</label>
                  <input
                    type="text"
                    required
                    value={formGroup}
                    onChange={(e) => setFormGroup(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    placeholder="Contoh: Kelompok Sapi A"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Alamat Mukim</label>
                <textarea
                  required
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full px-3.5 py-2.3 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                  placeholder="Alamat rumah lengkap..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Alokasi Hewan</label>
                  <select
                    value={formCowId}
                    onChange={(e) => setFormCowId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="">-- Hubungkan Sapi --</option>
                    {cows.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.cow_name} ({c.owner_group})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Administrasi</label>
                  <select
                    value={formStatus}
                    onChange={(e: any) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="paid">LUNAS (Paid)</option>
                    <option value="unpaid">Belum Lunas (Unpaid)</option>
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
                  Simpan Shohibul
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR CODE OVERLAY MODAL */}
      {qrModalOpen && selectedMudhohi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setQrModalOpen(false)}></div>
          
          <div className="bg-white border border-slate-150 rounded-2xl shadow-xl max-w-xs w-full relative z-10 p-6 text-center">
            <h4 className="font-bold text-slate-900 text-[14.5px] leading-tight">Digital QR Pass</h4>
            <p className="text-[10.5px] text-slate-500 mt-1">{selectedMudhohi.full_name}</p>
            
            <div className="my-5 flex items-center justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="w-48 h-48 border border-slate-100 rounded-xl p-1 shadow-sm" />
              ) : (
                <div className="w-48 h-48 bg-slate-100 animate-pulse rounded-xl"></div>
              )}
            </div>

            <p className="text-[10px] text-slate-400 leading-normal">
              Gunakan QR ini untuk validasi cepat kehadiran shohibul qurban di gerbang Masjid serta pengambilan berkas laporan tahunan.
            </p>

            <button
              onClick={() => setQrModalOpen(false)}
              className="mt-4 w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs py-2 rounded-xl border border-slate-200 cursor-pointer"
            >
              Tutup QR
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
