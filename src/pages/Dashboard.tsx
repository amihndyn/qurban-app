/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Cow, Mudhohi, Mustahiq, ActivityLog } from '../types';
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
  Legend
} from 'recharts';
import { 
  Beef, 
  Users, 
  HandHeart, 
  BadgeCheck, 
  ArrowUpRight, 
  Plus, 
  Coins, 
  TrendingUp,
  History,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [cows, setCows] = useState<Cow[]>([]);
  const [mudhohis, setMudhohis] = useState<Mudhohi[]>([]);
  const [mustahiqs, setMustahiqs] = useState<Mustahiq[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [cowsList, mudhohisList, mustahiqsList, actList] = await Promise.all([
          dbService.getCows(),
          dbService.getMudhohi(),
          dbService.getMustahiq(),
          dbService.getActivities(),
        ]);

        setCows(cowsList);
        setMudhohis(mudhohisList);
        setMustahiqs(mustahiqsList);
        setActivities(actList);
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Compute Metrics
  const totalCows = cows.length;
  const totalMudhohi = mudhohis.length;
  const totalMustahiq = mustahiqs.length;
  
  // Total funds collected from Mudhohi (where paid is true or estimated based on standard setting of 3.5jt per share)
  const paidMudhohisCount = mudhohis.filter((m) => m.payment_status === 'paid').length;
  const totalFundsCollected = paidMudhohisCount * 3500000;

  // Cows status counts
  const statusCounts = cows.reduce((acc, cow) => {
    acc[cow.slaughter_status] = (acc[cow.slaughter_status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusMap = [
    { name: 'Menunggu', key: 'waiting', color: '#64748b' }, // slate
    { name: 'Disembelih', key: 'slaughtered', color: '#d97706' }, // amber
    { name: 'Dikuliti', key: 'skinned', color: '#0284c7' }, // sky
    { name: 'Distribusi', key: 'distributed', color: '#10b981' }, // emerald
    { name: 'Selesai', key: 'finished', color: '#059669' }, // deep emerald
  ];

  const chartData = statusMap.map((s) => ({
    name: s.name,
    Jumlah: statusCounts[s.key] || 0,
    color: s.color,
  }));

  // Mustahiq Queue Summary Pie Chart Data
  const waitingMustahiq = mustahiqs.filter((m) => m.distribution_status === 'waiting').length;
  const distributedMustahiq = mustahiqs.filter((m) => m.distribution_status === 'distributed').length;

  const mustahiqChartData = [
    { name: 'Antre (Menunggu)', value: waitingMustahiq, color: '#f59e0b' },
    { name: 'Sudah Terima', value: distributedMustahiq, color: '#10b981' },
  ];

  // Sum total distributed meat
  // Assuming each distributed cow yields approx 60% of weight in meat bags, and we distribute
  const completedCows = cows.filter(c => c.slaughter_status === 'distributed' || c.slaughter_status === 'finished');
  const totalDistributedMeat = completedCows.reduce((sum, c) => sum + Math.round(c.weight * 0.6), 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 w-1/4 rounded-md animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 rounded-2xl animate-pulse"></div>
          <div className="h-96 bg-slate-200 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">Perkembangan Amaliah Qurban</h2>
          <p className="text-slate-500 text-sm mt-0.5">Pantauan data hewan, setoran shohibul (mudhohi), dan kupon mustahiq secara realtime.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/mudhohi"
            className="flex items-center gap-2 bg-emerald-900 text-white font-medium text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-800 transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Mudhohi</span>
          </Link>
          <Link
            to="/mustahiq"
            className="flex items-center gap-2 bg-white text-slate-800 border border-slate-250 font-medium text-xs px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <HandHeart className="w-3.5 h-3.5 text-emerald-600" />
            <span>Kupon Baru</span>
          </Link>
        </div>
      </div>

      {/* Grid Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Sapi */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-100 group-hover:text-emerald-50 text-5xl transition-colors select-none font-bold">
            🐄
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center mb-4">
            <Beef className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Hewan Sapi</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalCows} <span className="text-xs font-normal text-slate-500">ekor</span></h3>
          <p className="text-[11px] text-emerald-600 mt-2 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{cows.filter(c => c.slaughter_status === 'waiting').length} ekor antre penyembelihan</span>
          </p>
        </div>

        {/* Card 2: Mudhohi */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-100 group-hover:text-emerald-50 text-5xl transition-colors select-none font-bold">
            🤝
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-900 flex items-center justify-center mb-4">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Shohibul Qurban</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalMudhohi} <span className="text-xs font-normal text-slate-500">jiwa</span></h3>
          <p className="text-[11px] text-sky-600 mt-2 font-semibold flex items-center gap-1">
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>{paidMudhohisCount} telah lunas administrasi</span>
          </p>
        </div>

        {/* Card 3: Mustahiq */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-100 group-hover:text-emerald-50 text-5xl transition-colors select-none font-bold">
            🏷️
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center mb-4">
            <HandHeart className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kupon Mustahiq</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalMustahiq} <span className="text-xs font-normal text-slate-500">paket</span></h3>
          <p className="text-[11px] text-amber-600 mt-2 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{waitingMustahiq} paket dalam antrean distribusi</span>
          </p>
        </div>

        {/* Card 4: Distributed Meat */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-100 group-hover:text-emerald-50 text-5xl transition-colors select-none font-bold">
            📦
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-900 flex items-center justify-center mb-4">
            <Coins className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Daging Terdistribusi</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">±{totalDistributedMeat} <span className="text-xs font-normal text-slate-500">kg</span></h3>
          <p className="text-[11px] text-emerald-600 mt-2 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Fokus: Kualitas kemasan halal, bersih</span>
          </p>
        </div>
      </div>

      {/* Charts section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cow Progress status (Bar Chart) */}
        <div className="bg-white p-6 border border-slate-150 rounded-2xl lg:col-span-2 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h4 className="font-bold text-slate-900 tracking-tight text-sm">Alur & Progress Sapi</h4>
              <p className="text-xs text-slate-450 mt-0.5">Jumlah sebaran herba sapi qurban berdasarkan status pengerjaan panitia.</p>
            </div>
            <span className="text-xs text-slate-400 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 font-semibold">{totalCows} Sapi</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12.5px' }} 
                />
                <Bar dataKey="Jumlah" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mustahiq queues distribution status (Pie Chart) */}
        <div className="bg-white p-6 border border-slate-150 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-900 tracking-tight text-sm">Status Penyaluran Daging</h4>
            <p className="text-xs text-slate-450 mt-0.5">Rasio pengambilan paket daging oleh penerima (mustahiq).</p>
          </div>

          <div className="h-48 relative flex items-center justify-center">
            {mustahiqs.length === 0 ? (
              <div className="text-center text-xs text-slate-405 italic pt-10">Data kosong</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mustahiqChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {mustahiqChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-slate-800 leading-none">
                {mustahiqs.length > 0 ? Math.round((distributedMustahiq / totalMustahiq) * 100) : 0}%
              </span>
              <span className="text-[9.5px] uppercase font-bold text-slate-400 mt-0.5 tracking-wider">Tuntas</span>
            </div>
          </div>

          <div className="space-y-1.5 mt-2">
            {mustahiqChartData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-2 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono text-slate-800 font-bold">{item.value} Paket</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Dashboard Grid (Activities & Quick Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Realtime Activities Log feed */}
        <div className="bg-white p-6 border border-slate-150 rounded-2xl lg:col-span-2 shadow-sm">
          <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
            <h4 className="font-bold text-slate-900 tracking-tight text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-600" />
              <span>Aktivitas & Log Operasional Terbaru</span>
            </h4>
            <span className="animate-ping w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></span>
          </div>
          
          <div className="space-y-4 max-h-[290px] overflow-y-auto pr-1">
            {activities.length === 0 ? (
              <p className="text-slate-400 text-xs italic text-center p-8">Belum ada aktivitas tercatat.</p>
            ) : (
              activities.map((act) => {
                let badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                if (act.module === 'cow') badgeColor = 'bg-amber-50 text-amber-800 border-amber-100';
                if (act.module === 'mustahiq') badgeColor = 'bg-rose-50 text-rose-800 border-rose-100';
                if (act.module === 'auth') badgeColor = 'bg-purple-50 text-purple-800 border-purple-100';

                return (
                  <div key={act.id} className="flex gap-3 text-sm pb-3.5 border-b border-slate-50 last:border-0 last:pb-0">
                    <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md border min-w-[70px] text-center h-fit ${badgeColor}`}>
                      {act.module}
                    </span>
                    <div className="flex-1">
                      <p className="text-slate-700 font-medium text-[13.5px] leading-snug">{act.message}</p>
                      <span className="text-[10.5px] text-slate-400 font-mono mt-0.5 inline-block">
                        {new Date(act.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Info panel: Tatatertib & SOP Qurban */}
        <div className="bg-emerald-900 text-emerald-50 p-6 rounded-2xl shadow-md border border-emerald-950 flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase font-extrabold text-emerald-300 tracking-widest block mb-1">Panduan & Amalan</span>
            <h4 className="font-bold text-white tracking-tight text-lg mb-3">SOP Syariah Operasional</h4>
            <p className="text-xs text-emerald-100/90 leading-relaxed mb-4">
              Panitia berkewajiban menjaga kesucian syariat qurban dengan memperhatikan kesehatan hewan, kebersihan pemotongan (halal-tayyib), dan ketepatan sasaran pembagian daging.
            </p>
            <ul className="space-y-2.5 text-[11px] text-emerald-200">
              <li className="flex items-start gap-2.5">
                <span className="text-amber-300 mt-0.5">✓</span>
                <span>Hewan berumur cukup, sehat, gemuk, tidak cacat fisik sedikitpun.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-amber-300 mt-0.5">✓</span>
                <span>Penyembelihan menghadap kiblat dengan pisau sangat tajam untuk memudahkan hewan.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-amber-300 mt-0.5">✓</span>
                <span>Satu sapi digunakan untuk iuran maksimal 7 orang (shohibul qurban).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-amber-300 mt-0.5">✓</span>
                <span>Kupon diatur terbagi atas beberapa sesi guna meminimalisir kerumunan.</span>
              </li>
            </ul>
          </div>
          <div className="pt-5 border-t border-emerald-800 text-[10.5px] text-emerald-300 flex items-center justify-between">
            <span className="font-bold">Masjid Jami Al-Ihsan</span>
            <span>Ver. 2.0 LTS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
