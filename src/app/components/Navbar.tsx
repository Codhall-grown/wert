import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { ShoppingCart, User, Menu, X, ChevronDown, Sparkles, LayoutDashboard } from 'lucide-react';
import { useApp } from '../Root';

const NAV_LINKS = [
  { to: '/catalog',      label: 'Catálogo' },
  { to: '/configurator', label: 'Personalizar' },
  { to: '/admin',        label: 'Admin' },
];

export function Navbar() {
  const { cart, user } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const isActive = (to: string) => location.pathname === to;

  const navBg = isHome && !scrolled
    ? 'rgba(0,0,0,0)'
    : 'rgba(255,255,255,0.95)';
  const navBorder = isHome && !scrolled
    ? 'rgba(255,255,255,0.0)'
    : '1px solid rgba(7,8,13,0.07)';
  const textColor = isHome && !scrolled ? '#FFFFFF' : 'var(--foreground)';
  const mutedText = isHome && !scrolled ? 'rgba(255,255,255,0.65)' : 'var(--muted-foreground)';
  const logoColor = isHome && !scrolled ? '#FFFFFF' : 'var(--foreground)';
  const iconBg    = isHome && !scrolled ? 'rgba(255,255,255,0.12)' : '#2563EB';

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: navBg,
          backdropFilter: scrolled || !isHome ? 'blur(20px) saturate(1.8)' : 'none',
          borderBottom: navBorder,
          transition: 'background-color 0.3s ease, border-color 0.3s ease',
        }}
      >
        <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between gap-4">

          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2.5 no-underline flex-shrink-0">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg"
              style={{ backgroundColor: iconBg, transition: 'background-color 0.3s' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2 L20 7 L20 17 L12 22 L4 17 L4 7 Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M12 7 L16 9.5 L16 14.5 L12 17 L8 14.5 L8 9.5 Z" fill="white" opacity="0.6" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 800,
                fontSize: '1.15rem',
                letterSpacing: '-0.03em',
                color: logoColor,
                transition: 'color 0.3s',
              }}
            >
              PoloCraft
            </span>
          </Link>

          {/* ── Desktop Nav Links ── */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="px-4 py-2 rounded-xl no-underline transition-all"
                style={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: isActive(l.to)
                    ? (isHome && !scrolled ? '#FFFFFF' : 'var(--foreground)')
                    : mutedText,
                  backgroundColor: isActive(l.to)
                    ? (isHome && !scrolled ? 'rgba(255,255,255,0.12)' : 'var(--muted)')
                    : 'transparent',
                }}
              >
                {l.label}
              </Link>
            ))}

            {user && (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl no-underline transition-all"
                style={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: isActive('/dashboard')
                    ? (isHome && !scrolled ? '#FFFFFF' : 'var(--foreground)')
                    : mutedText,
                  backgroundColor: isActive('/dashboard')
                    ? (isHome && !scrolled ? 'rgba(255,255,255,0.12)' : 'var(--muted)')
                    : 'transparent',
                }}
              >
                Mi cuenta
              </Link>
            )}
          </div>

          {/* ── Right Actions ── */}
          <div className="flex items-center gap-2">
            {/* Personalizar CTA — only on non-hero/home */}
            {location.pathname !== '/configurator' && (
              <Link
                to="/configurator"
                className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-xl no-underline transition-all"
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  backgroundColor: isHome && !scrolled ? 'rgba(255,255,255,0.14)' : '#2563EB',
                  color: '#FFFFFF',
                  letterSpacing: '0.01em',
                  border: isHome && !scrolled ? '1px solid rgba(255,255,255,0.22)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                <Sparkles size={13} />
                Diseñar polo
              </Link>
            )}

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex items-center justify-center w-10 h-10 rounded-xl no-underline transition-colors"
              style={{ color: textColor }}
            >
              <ShoppingCart size={19} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-5 h-5 flex items-center justify-center rounded-full px-1"
                  style={{
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                    lineHeight: 1,
                  }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User / Login */}
            <Link
              to={user ? '/dashboard' : '/login'}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl no-underline transition-all"
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: isHome && !scrolled ? 'rgba(255,255,255,0.10)' : 'var(--muted)',
                color: textColor,
                border: isHome && !scrolled ? '1px solid rgba(255,255,255,0.16)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {user ? (
                <>
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: '#2563EB', color: '#fff', fontSize: '0.65rem', fontWeight: 800 }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  {user.name.split(' ')[0]}
                </>
              ) : (
                <>
                  <User size={14} />
                  Ingresar
                </>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-xl"
              onClick={() => setOpen(!open)}
              style={{ color: textColor, background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* ── Mobile Menu ── */}
        {open && (
          <div
            className="md:hidden flex flex-col gap-1 px-4 pb-4 pt-2"
            style={{
              backgroundColor: 'rgba(255,255,255,0.98)',
              backdropFilter: 'blur(20px)',
              borderTop: '1px solid var(--border)',
            }}
          >
            {[...NAV_LINKS, ...(user ? [{ to: '/dashboard', label: 'Mi cuenta' }] : [])].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="px-4 py-3 rounded-xl no-underline flex items-center justify-between"
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: 'var(--foreground)',
                  backgroundColor: isActive(l.to) ? 'var(--muted)' : 'transparent',
                }}
              >
                {l.label}
              </Link>
            ))}
            <div style={{ height: 1, backgroundColor: 'var(--border)', margin: '4px 0' }} />
            <Link
              to={user ? '/dashboard' : '/login'}
              className="px-4 py-3 rounded-xl no-underline text-center"
              style={{
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              {user ? `Hola, ${user.name.split(' ')[0]}` : 'Iniciar sesión'}
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
