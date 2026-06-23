import React from 'react';
import { Link } from 'react-router';
import { PackageOpen, AlertCircle } from 'lucide-react';

// Spinner reutilizable (mismo estilo que el de rutas protegidas).
export function Spinner({ size = 28 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '3px solid var(--border)',
        borderTopColor: '#2563EB',
        animation: 'polocraft-spin 0.7s linear infinite',
      }}
    >
      <style>{`@keyframes polocraft-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// Estado de carga a pantalla parcial.
export function CatalogLoading({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ minHeight: 360 }}>
      <Spinner />
      <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>{label}</p>
    </div>
  );
}

// Estado de error controlado (no rompe la app).
export function CatalogError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3" style={{ minHeight: 360 }}>
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: '#FEE2E2' }}
      >
        <AlertCircle size={26} style={{ color: '#DC2626' }} />
      </div>
      <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.1rem', color: 'var(--foreground)' }}>
        No se pudo cargar el contenido
      </h3>
      <p style={{ fontSize: '0.88rem', color: 'var(--muted-foreground)', maxWidth: 420 }}>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            marginTop: 4,
            padding: '10px 20px',
            borderRadius: 12,
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.85rem',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

// Estado vacío (no hay datos cargados todavía).
export function CatalogEmpty({
  title = 'Aún no hay productos',
  message = 'El catálogo está vacío. Ejecuta el SQL de la Fase 2 en Supabase para cargar los productos.',
  showCatalogLink = false,
}: {
  title?: string;
  message?: string;
  showCatalogLink?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3" style={{ minHeight: 360 }}>
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: 'var(--muted)' }}
      >
        <PackageOpen size={26} style={{ color: 'var(--muted-foreground)' }} />
      </div>
      <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.1rem', color: 'var(--foreground)' }}>
        {title}
      </h3>
      <p style={{ fontSize: '0.88rem', color: 'var(--muted-foreground)', maxWidth: 440 }}>{message}</p>
      {showCatalogLink && (
        <Link
          to="/catalog"
          className="no-underline"
          style={{
            marginTop: 4,
            padding: '10px 20px',
            borderRadius: 12,
            backgroundColor: 'var(--muted)',
            color: 'var(--foreground)',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}
        >
          Volver al catálogo
        </Link>
      )}
    </div>
  );
}
