import React from 'react';
import { Navigate } from 'react-router';
import { useApp } from '../Root';

// Pantalla mínima mientras se resuelve la sesión (evita parpadeo/redirección prematura).
function AuthLoader() {
  return (
    <div
      className="flex items-center justify-center"
      style={{ minHeight: 'calc(100vh - 64px)', backgroundColor: 'var(--background)' }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          border: '3px solid var(--border)',
          borderTopColor: '#2563EB',
          animation: 'polocraft-spin 0.7s linear infinite',
        }}
      />
      <style>{`@keyframes polocraft-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/**
 * Protege rutas que requieren cualquier usuario autenticado.
 * Si no hay sesión, redirige a /login.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();

  if (loading) return <AuthLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/**
 * Protege rutas exclusivas de administradores.
 * - Sin sesión  -> /login
 * - Sin rol admin -> /dashboard
 */
export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();

  if (loading) return <AuthLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
