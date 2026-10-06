import React from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <div className="grid min-h-screen place-items-center"><div className="loader" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user?.role !== 'admin') {
    return (
      <main className="container grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="eyebrow">Giriş məhdudlaşdırılıb</p>
          <h1 className="page-title text-4xl">Bu bölməyə icazəniz yoxdur</h1>
          <p className="mx-auto mt-4 max-w-md text-[#808080]">Admin panelinə yalnız administrator hesabları daxil ola bilər.</p>
          <Link to="/" className="button mt-8">Ana səhifəyə qayıt</Link>
        </div>
      </main>
    );
  }
  return <Outlet />;
}
