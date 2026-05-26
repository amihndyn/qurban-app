/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'panitia')[];
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[60vh] text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mb-4 animate-bounce">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Akses Terbatas (Khusus Admin)</h3>
        <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
          Maaf, halaman ini hanya dapat diakses oleh Admin DKM. Akun panitia Anda ({user?.full_name}) tidak memiliki izin akses untuk modul ini. Silakan hubungi ketua pengurus untuk bantuan.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
