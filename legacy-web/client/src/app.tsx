import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, ROLE_SUBJECT } from '@lark-apaas/client-toolkit/auth';

import Layout from './components/Layout';
import NotFound from './pages/NotFound/NotFound';
import HomePage from './pages/home/HomePage';
import BuildingDetailPage from './pages/building/BuildingDetailPage';
import AlarmDetailPage from './pages/alarm/AlarmDetailPage';
import AuthorizationPage from './pages/admin/AuthorizationPage';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { ability, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }
  const isAdmin = ability.can('admin', ROLE_SUBJECT);
  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
};

const RoutesComponent = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="buildings/:id" element={<BuildingDetailPage />} />
        <Route path="alarms/:id" element={<AlarmDetailPage />} />
        <Route
          path="admin/authorizations"
          element={
            <AdminRoute>
              <AuthorizationPage />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default RoutesComponent;
