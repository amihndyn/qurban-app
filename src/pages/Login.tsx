/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'motion/react';
import { Shield, KeyRound, ArrowRight, Sparkles } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, isSupabaseLinked } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast('Form login harap dilengkapi!', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        toast('Selamat datang kembali! Sesi berhasil masuk.', 'success');
        navigate('/');
      } else {
        toast(res.error || 'Autentikasi gagal', 'error');
      }
    } catch (err: any) {
      toast('Terjadi kesalahan pada sistem saat login', 'error');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (type: 'admin' | 'panitia') => {
    if (type === 'admin') {
      setEmail('admin@qurban.com');
      setPassword('admin123');
    } else {
      setEmail('panitia@qurban.com');
      setPassword('panitia123');
    }
    toast(`Mengisi kredensial demo: ${type === 'admin' ? 'Admin' : 'Panitia'}`, 'info');
  };

  return (
    <div className="min-h-screen bg-slate-55 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden bg-slate-100">
      {/* Background Decorative Circles */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-60"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-emerald-50 rounded-full blur-3xl opacity-50"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="mx-auto w-16 h-16 bg-emerald-900 rounded-2xl flex items-center justify-center font-bold text-3xl shadow-lg ring-4 ring-emerald-50 mb-4 animate-bounce">
          🕌
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Qurban App Command Center</h2>
        <p className="mt-1.5 text-sm text-slate-500 max-w">
          Manajemen Hewan Qurban, Mudhohi & Distribusi Mustahiq
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-150 rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-650">
                Alamat Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-all bg-slate-50/50"
                  placeholder="admin@qurban.com atau panitia@qurban.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-650">
                Kata Sandi
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-all bg-slate-50/50"
                  placeholder="Masukkan password Anda"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-emerald-900 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                ) : (
                  <>
                    <span>Masuk Sesi Kerja</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Sandbox Clicker Hints */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Demo Kredensial Cepat:
              </span>
              <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                Mode: {isSupabaseLinked ? 'Live Supabase + Fallback' : 'Local Mirror'}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => autofill('admin')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-dashed border-emerald-100 hover:bg-emerald-50/30 text-emerald-900 hover:border-emerald-500 transition-all cursor-pointer justify-start"
              >
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Akun Admin
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-mono">admin@qurban.com</span>
              </button>

              <button
                type="button"
                onClick={() => autofill('panitia')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-dashed border-sky-100 hover:bg-sky-50/30 text-sky-900 hover:border-sky-500 transition-all cursor-pointer justify-start"
              >
                <span className="text-xs font-bold text-sky-900 flex items-center gap-1">
                  <KeyRound className="w-3 h-3" /> Akun Panitia
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-mono">panitia@qurban.com</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
