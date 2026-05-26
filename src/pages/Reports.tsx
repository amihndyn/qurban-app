/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Cow, Mudhohi, Mustahiq, QurbanSettings } from '../types';
import { useToast } from '../context/ToastContext';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { 
  FileText, 
  Download, 
  Coins, 
  TrendingUp, 
  PiggyBank, 
  ShoppingBag, 
  Activity,
  Calculator,
  Percent,
  History
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

export const ReportsComponent: React.FC = () => {
  const { toast } = useToast();

  const [cows, setCows] = useState<Cow[]>([]);
  const [mudhohis, setMudhohis] = useState<Mudhohi[]>([]);
  const [mustahiqs, setMustahiqs] = useState<Mustahiq[]>([]);
  const [settings, setSettings] = useState<QurbanSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const [cList, mList, muList, setRes] = await Promise.all([
          dbService.getCows(),
          dbService.getMudhohi(),
          dbService.getMustahiq(),
          dbService.getSettings(),
        ]);
        setCows(cList);
        setMudhohis(mList);
        setMustahiqs(muList);
        setSettings(setRes);
      } catch (err) {
        toast('Gagal memuat berkas laporan', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, []);

  // --- FINANCIAL CALCULATIONS ---
  const pricePerShare = settings?.contribution_price || 3500000;
  const totalRegisteredMudhohi = mudhohis.length;
  const paidMudhohis = mudhohis.filter((m) => m.payment_status === 'paid').length;
  const unpaidMudhohis = totalRegisteredMudhohi - paidMudhohis;

  // Revenue
  const totalRevenue = paidMudhohis * pricePerShare;
  const projectedRevenue = totalRegisteredMudhohi * pricePerShare;

  // Expenses Estimate (Mock budgets allocation based on actual count)
  // Procuring cows: average 19jt per cow
  const costPerCow = 21000000;
  const totalCowsPurchased = cows.length;
  const costCowProcurement = totalCowsPurchased * costPerCow;

  // Operational cost: Shohibul/Mustahiq packet wrapping, slaughterer jagal, tents & transport (est 1.5jt per cow)
  const costOperational = totalCowsPurchased * 1500000;
  const costMiscellaneous = 2500000; // global overhead

  const totalExpenses = costCowProcurement + costOperational + costMiscellaneous;
  const remainingCashBalance = totalRevenue - totalExpenses;

  // --- CHART DATA PREPS ---
  const budgetAllocationData = [
    { name: 'Pengadaan Sapi', value: costCowProcurement, color: '#15803d' }, // green-700
    { name: 'Logistik & SOP Jagal', value: costOperational, color: '#0369a1' }, // sky-700
    { name: 'Konsumsi & ATK', value: costMiscellaneous, color: '#b45309' }, // amber-700
  ];

  const historicalData = [
    { tahun: '1444H', shohibul: 12, dana: 36000000 },
    { tahun: '1445H', shohibul: 18, dana: 54000000 },
    { tahun: '1446H', shohibul: 24, dana: 84000000 },
    { tahun: '1447H (Kini)', shohibul: totalRegisteredMudhohi, dana: totalRevenue },
  ];

  // Helper formatting rupiah
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // --- PROCESS EXCEL EXPORT LEDGER ---
  const handleExportExcelLedger = () => {
    try {
      const summaryRows = [
        { Parameter: 'Tahun Anggaran Qurban', Nilai: `${settings?.qurban_year || 1447} Hijriah` },
        { Parameter: 'Harga Iuran Per Jiwa', Nilai: formatRupiah(pricePerShare) },
        { Parameter: 'Total Hubungan Shohibul (Mudhohi)', Nilai: `${totalRegisteredMudhohi} Orang` },
        { Parameter: 'Total Lunas (Paid)', Nilai: `${paidMudhohis} Orang` },
        { Parameter: 'Total Dana Terkumpul (A)', Nilai: formatRupiah(totalRevenue) },
        { Parameter: 'Biaya Pembelian Hewan', Nilai: formatRupiah(costCowProcurement) },
        { Parameter: 'Biaya Operasional Lapangan', Nilai: formatRupiah(costOperational) },
        { Parameter: 'Biaya ATK & Tak Terduga', Nilai: formatRupiah(costMiscellaneous) },
        { Parameter: 'Total Alokasi Rencana Belanja (B)', Nilai: formatRupiah(totalExpenses) },
        { Parameter: 'Sisa Saldo Kas Bersih (A - B)', Nilai: formatRupiah(remainingCashBalance) }
      ];

      const worksheet1 = XLSX.utils.json_to_sheet(summaryRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet1, 'Ringkasan Keuangan');

      // Add Shohibul Detailed lists
      const shohibulRows = mudhohis.map((m, idx) => ({
        No: idx + 1,
        'Nama Shohibul': m.full_name,
        'No WhatsApp': m.phone_number,
        'Alokasi Kelompok': m.group_name,
        'Iuran Setor': pricePerShare,
        'Status Bayar': m.payment_status.toUpperCase()
      }));
      const worksheet2 = XLSX.utils.json_to_sheet(shohibulRows);
      XLSX.utils.book_append_sheet(workbook, worksheet2, 'Rincian Iuran Shohibul');

      XLSX.writeFile(workbook, `Laporan_Keuangan_Qurban_${settings?.qurban_year || 1447}H.xlsx`);
      toast('Laporan Excel Ledger berhasil dibuat!', 'success');
    } catch (e) {
      toast('Gagal memproses spreadsheet', 'error');
    }
  };

  // --- PRINT LEDGER PDF STATEMENT ---
  const handlePrintPdfStatement = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Cover Header block
      doc.setFillColor(6, 78, 59); // Emerald-900 background tint
      doc.rect(10, 10, 190, 40, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('LAPORAN PERTANGGUNGJAWABAN FINANCE', 105, 24, { align: 'center' });
      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`Operasional Amaliah Qurban Masjid Raya Al-Ihsan - Tahun ${settings?.qurban_year || 1447} H`, 105, 31, { align: 'center' });
      doc.text(`Dicetak Pada: ${new Date().toLocaleDateString('id-ID')}`, 105, 37, { align: 'center' });

      // Financial Cash overview block
      doc.setTextColor(15, 23, 42); // slate 900
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('I. RINGKASAN REVENUE & CASH-INFLOWS', 15, 65);

      doc.setLineWidth(0.3);
      doc.line(15, 68, 195, 68);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`1. Total Shohibul Terdaftar:`, 18, 77);
      doc.setFont('helvetica', 'bold');
      doc.text(`${totalRegisteredMudhohi} Orang`, 105, 77);

      doc.setFont('helvetica', 'normal');
      doc.text(`2. Total Shohibul Pembayaran LUNAS:`, 18, 83);
      doc.setFont('helvetica', 'bold');
      doc.text(`${paidMudhohis} Orang`, 105, 83);

      doc.setFont('helvetica', 'normal');
      doc.text(`3. Total Dana Tunai Terkumpul (Cash):`, 18, 89);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(16, 124, 65); // Green currency color
      doc.text(formatRupiah(totalRevenue), 105, 89);

      // Allocations section
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('II. RINCIAN BELANJA DAN OPERASIONAL (EXPENSES)', 15, 105);
      doc.line(15, 108, 195, 108);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`1. Biaya Pengadaan Hewan Sapi (Est @${formatRupiah(costCowProcurement/totalCowsPurchased)}):`, 18, 117);
      doc.setFont('helvetica', 'bold');
      doc.text(formatRupiah(costCowProcurement), 105, 117);

      doc.setFont('helvetica', 'normal');
      doc.text(`2. Biaya Konsumsi, Tenda & Jagal (Est @${formatRupiah(costOperational/totalCowsPurchased)}):`, 18, 123);
      doc.setFont('helvetica', 'bold');
      doc.text(formatRupiah(costOperational), 105, 123);

      doc.setFont('helvetica', 'normal');
      doc.text(`3. Biaya ATK, Telepon & Tak Terduga:`, 18, 129);
      doc.setFont('helvetica', 'bold');
      doc.text(formatRupiah(costMiscellaneous), 105, 129);

      doc.setLineWidth(0.6);
      doc.line(15, 134, 195, 134);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL SELURUH BELANJA NEGARA:', 18, 140);
      doc.text(formatRupiah(totalExpenses), 105, 140);

      // Sisa Saldo
      doc.setLineWidth(0.3);
      doc.line(15, 145, 195, 145);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('SISA SALDO KAS BERSIH (NET BALANCE):', 18, 153);
      doc.setTextColor(217, 119, 6); // Gold alert
      doc.text(formatRupiah(remainingCashBalance), 105, 153);

      // Footnote signatures
      doc.setTextColor(100, 110, 120);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.text('* Laporan ini disusun secara mandiri, transparan, dan dapat dipertanggungjawabkan dihadapan jamaah.', 15, 175);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(20, 25, 30);
      doc.text('Mengetahui / Menyetujui,', 155, 195, { align: 'center' });
      doc.text('Bendahara Masjid,', 155, 201, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.text('Haji Syarifuddin', 155, 222, { align: 'center' });

      doc.save(`Laporan_Finansial_Qurban_${settings?.qurban_year || 1447}H.pdf`);
      toast('LPJ Keuangan PDF berhasil dibuat!', 'success');
    } catch (e) {
      toast('Gagal mengekspor PDF', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 w-1/4 rounded-md animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        <div className="h-[400px] bg-slate-200 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header frame */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Financial & Annual Report Desk</h2>
          <p className="text-xs text-slate-500 mt-1">
            Transparansi buku kas, sebaran modal pengadaan, serta arsip data sejarah jamaah dari tahun ke tahun.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcelLedger}
            className="flex items-center gap-1.5 bg-white text-slate-800 border border-slate-250 font-semibold text-xs px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Ledger Excel</span>
          </button>

          <button
            onClick={handlePrintPdfStatement}
            className="flex items-center gap-1.5 bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 transition-all cursor-pointer shadow-sm"
          >
            <FileText className="w-4 h-4 text-emerald-250 animate-pulse" />
            <span>Unduh Laporan PDF</span>
          </button>
        </div>
      </div>

      {/* THREE LARGE METRIC BILLBOARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Revenue */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm relative overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center mb-4">
            <Coins className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Kas Terkumpul</p>
          <h3 className="text-2xl font-black text-slate-940 mt-1 text-emerald-900">{formatRupiah(totalRevenue)}</h3>
          <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
            Berasal dari <b>{paidMudhohis}</b> shohibul lunas (@{formatRupiah(pricePerShare)})
          </p>
        </div>

        {/* Card 2: Spent */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm relative overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-950 flex items-center justify-center mb-4">
            <ShoppingBag className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pengeluaran & Belanja</p>
          <h3 className="text-2xl font-black text-slate-940 mt-1 text-rose-700">{formatRupiah(totalExpenses)}</h3>
          <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
            Belanja {totalCowsPurchased} sapi, pisau jagal, plastik wrapping, ATK.
          </p>
        </div>

        {/* Card 3: Free Cash Balance */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm relative overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center mb-4">
            <PiggyBank className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sisa Saldo Kas Bersih</p>
          <h3 className={`text-2xl font-black text-slate-940 mt-1 ${remainingCashBalance >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            {formatRupiah(remainingCashBalance)}
          </h3>
          <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
            Surplus atau sisa iuran aman dipegang bendahara DKM.
          </p>
        </div>
      </div>

      {/* GRAPH ALLOCATIONS GRIDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart: Expenses Allocations breakdown */}
        <div className="bg-white p-6 border border-slate-150 rounded-2xl shadow-sm">
          <h4 className="font-bold text-slate-900 tracking-tight text-sm mb-1.5">Rasio Alokasi Dana Iuran</h4>
          <p className="text-xs text-slate-500 mb-4">Diagram penyerapan sebaran iuran qurban guna transparansi dewan.</p>

          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={budgetAllocationData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={50}
                  dataKey="value"
                  paddingAngle={5}
                >
                  {budgetAllocationData.map((b, idx) => (
                    <Cell key={`cell-${idx}`} fill={b.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatRupiah(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-4">
            {budgetAllocationData.map((b, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs font-medium">
                <span className="flex items-center gap-2 text-slate-500">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color }} />
                  {b.name}
                </span>
                <span className="font-bold text-slate-800 font-mono">{formatRupiah(b.value)} ({Math.round((b.value / totalExpenses) * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar/Line Chart: Annual progressions (Sejarah Perkembangan Qurban) */}
        <div className="bg-white p-6 border border-slate-150 rounded-2xl shadow-sm">
          <h4 className="font-bold text-slate-900 tracking-tight text-sm mb-1.5">Historis & Grafik Tahunan</h4>
          <p className="text-xs text-slate-500 mb-4">Kurva perkembangan jumlah shohibul (mudhohi) dari tahun ke tahun.</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="tahun" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip formatter={(val: number) => typeof val === 'number' && val > 100 ? formatRupiah(val) : `${val} Orang`} />
                <Line type="monotone" dataKey="shohibul" stroke="#15803d" strokeWidth={3} name="Jumlah Shohibul" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl mt-4 flex items-center gap-2.5 text-xs">
            <TrendingUp className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <p className="text-slate-600 leading-snug">
              Amaliah Qurban tahun ini mengalami tren **POSITIF** didampingi oleh kenaikan sebaran kupon mustahiq yang higienis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
