/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/db';
import { 
  LayoutDashboard, 
  Users, 
  HandHeart, 
  Beef, 
  FileSpreadsheet, 
  Settings as SettingsIcon, 
  LogOut, 
  Menu, 
  X, 
  UserSquare2, 
  Sparkles, 
  Database, 
  CheckCircle2, 
  HelpCircle,
  Clock
} from 'lucide-react';
import { QurbanSettings } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout, isSupabaseLinked } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appSettings, setAppSettings] = useState<QurbanSettings | null>(null);

  useEffect(() => {
    dbService.getSettings().then((res) => {
      setAppSettings(res);
    });
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'panitia'] },
    { name: 'Data Mudhohi', path: '/mudhohi', icon: Users, roles: ['admin', 'panitia'] },
    { name: 'Data Mustahiq', path: '/mustahiq', icon: HandHeart, roles: ['admin', 'panitia'] },
    { name: 'Manajemen Sapi', path: '/cows', icon: Beef, roles: ['admin', 'panitia'] },
    { name: 'Panitia', path: '/panitia', icon: UserSquare2, roles: ['admin', 'panitia'] },
    { name: 'Laporan & Finansial', path: '/reports', icon: FileSpreadsheet, roles: ['admin', 'panitia'] },
    { name: 'Pengaturan', path: '/settings', icon: SettingsIcon, roles: ['admin'] },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-64 bg-emerald-900 text-emerald-50 border-r border-emerald-950 flex-shrink-0">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-emerald-820 flex flex-col gap-1.5 matches-glow">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-700 rounded-lg flex items-center justify-center text-emerald-100 font-bold border border-emerald-600 shadow-sm shadow-emerald-950/25">
              🕌
            </div>
            <div>
              <h1 id="sidebar-app-name" className="text-base font-bold text-white tracking-wide leading-tight">Qurban App</h1>
              <p className="text-[11px] text-emerald-300 font-medium font-mono leading-none">
                {appSettings?.mosque_name || 'Masjid Al-Ihsan'}
              </p>
            </div>
          </div>
          <div className="mt-2.5 px-2 py-0.5 bg-emerald-950/40 rounded-full border border-emerald-800/20 inline-flex items-center gap-1 w-max">
            <Sparkles className="w-3 h-3 text-amber-400 rotate-12" />
            <span className="text-[10px] font-bold tracking-wider text-amber-200 uppercase">
              Tahun {appSettings?.qurban_year || 1447} H
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const hasPermission = user && item.roles.includes(user.role);
            if (!hasPermission) return null;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-sm ring-1 ring-emerald-600/30'
                    : 'text-emerald-150 hover:bg-emerald-850 hover:text-white'
                }`}
              >
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Database Status Indicator Bar */}
        <div className="p-4 mx-4 mb-4 rounded-xl bg-emerald-950/45 border border-emerald-800/15 text-[11px]">
          <div className="flex items-center justify-between font-medium">
            <span className="text-emerald-300 flex items-center gap-1.5">
              <Database className="w-3 h-3 text-emerald-400" /> DB Connection:
            </span>
            <span className={`font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded text-[9px] ${
              isSupabaseLinked 
                ? 'bg-sky-500/20 text-sky-200 border border-sky-500/10' 
                : 'bg-amber-500/20 text-amber-200 border border-amber-500/10'
            }`}>
              {isSupabaseLinked ? 'SUPABASE' : 'SEMI-OFFLINE'}
            </span>
          </div>
          <p className="text-[9.5px] text-emerald-450 mt-1 leading-snug">
            {isSupabaseLinked 
              ? 'Terhubung penuh & Sync ke database cloud.' 
              : 'Menggunakan penyimpanan Mirror LocalStorage.'}
          </p>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-emerald-820 bg-emerald-950/20 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs ring-1 ring-emerald-600">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-white truncate">{user?.full_name || 'Al-Muslih'}</h4>
              <p className="text-[10px] text-emerald-450 uppercase tracking-widest font-bold">
                Role: {user?.role || 'Panitia'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-emerald-850 hover:bg-red-900 border border-emerald-800/40 hover:border-red-800 rounded-lg text-xs font-medium text-emerald-300 hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* 2. MOBILE SIDEBAR OVERLAY */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)}></div>
          
          {/* Menu Drawer */}
          <div className="relative w-72 bg-emerald-900 text-emerald-50 flex flex-col">
            <div className="p-6 border-b border-emerald-820 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🕌</span>
                <div>
                  <h1 className="text-sm font-bold text-white tracking-wide">Qurban App</h1>
                  <p className="text-[10px] text-emerald-300 font-mono">{appSettings?.mosque_name || 'Masjid Al-Ihsan'}</p>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-emerald-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-5 space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const hasPermission = user && item.roles.includes(user.role);
                if (!hasPermission) return null;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-800 text-white shadow-md'
                        : 'text-emerald-150 hover:bg-emerald-850 hover:text-white'
                    }`}
                  >
                    <item.icon className="w-4 h-4 text-emerald-400" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-emerald-820 bg-emerald-950/20 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">{user?.full_name}</h4>
                  <p className="text-[10px] text-emerald-450 uppercase tracking-widest font-bold">Role: {user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-emerald-850 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Sesi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Row */}
        <header className="bg-white border-b border-slate-150 h-16 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 text-slate-500 hover:text-slate-800 lg:hidden cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-mono font-bold tracking-tight text-slate-500 select-none">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium bg-emerald-50 border border-emerald-100 text-emerald-850 px-2.5 py-1 rounded-full select-none flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block"></span>
              Operasional Aktif {appSettings?.qurban_year || 1447}H
            </span>
          </div>
        </header>

        {/* Dynamic Workspace Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
