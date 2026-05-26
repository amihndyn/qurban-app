/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleGuard } from './components/RoleGuard';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages import
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { MudhohiComponent } from './pages/Mudhohi';
import { MustahiqComponent } from './pages/Mustahiq';
import { CowsComponent } from './pages/Cows';
import { PanitiaComponent } from './pages/Panitia';
import { ReportsComponent } from './pages/Reports';
import { SettingsComponent } from './pages/Settings';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes (Dashboard & Modules) */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/mudhohi"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MudhohiComponent />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/mustahiq"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MustahiqComponent />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cows"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CowsComponent />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/panitia"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <PanitiaComponent />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <ReportsComponent />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['admin']}>
                    <DashboardLayout>
                      <SettingsComponent />
                    </DashboardLayout>
                  </RoleGuard>
                </ProtectedRoute>
              }
            />

            {/* Fallback Catch */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}
