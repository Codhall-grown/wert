import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Eye, EyeOff, Mail, Lock, User, Zap, ArrowRight } from 'lucide-react';
import { useApp } from '../Root';

type Mode = 'login' | 'register' | 'forgot';

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { signIn, signUp, resetPassword } = useApp();
  const nav = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    const { error } = await signIn(email, password);
    setBusy(false);
    if (error) {
      setError(error);
      return;
    }
    nav('/dashboard');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    const { error, needsConfirmation } = await signUp(name, email, password);
    setBusy(false);
    if (error) {
      setError(error);
      return;
    }
    if (needsConfirmation) {
      setNotice('Cuenta creada. Revisa tu correo para confirmar tu cuenta antes de iniciar sesión.');
      setMode('login');
      return;
    }
    nav('/dashboard');
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error } = await resetPassword(email);
    setBusy(false);
    if (error) {
      setError(error);
      return;
    }
    setSent(true);
  };

  // Caja reutilizable para mostrar errores, respetando el estilo visual.
  const ErrorBox = () =>
    error ? (
      <div
        className="p-3 rounded-xl mb-4"
        style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}
      >
        <p style={{ fontSize: '0.82rem', fontWeight: 600, color: '#B91C1C', margin: 0 }}>{error}</p>
      </div>
    ) : null;

  const NoticeBox = () =>
    notice ? (
      <div
        className="p-3 rounded-xl mb-4"
        style={{ backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0' }}
      >
        <p style={{ fontSize: '0.82rem', fontWeight: 600, color: '#166534', margin: 0 }}>{notice}</p>
      </div>
    ) : null;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px 12px 42px',
    borderRadius: 12,
    border: '1.5px solid var(--border)',
    backgroundColor: 'var(--input-background)',
    fontSize: '0.9rem',
    color: 'var(--foreground)',
    outline: 'none',
    transition: 'border-color 0.15s',
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--background)' }}>
      {/* Left panel – decorative */}
      <div
        className="hidden lg:flex flex-col justify-between p-12 w-[45%] relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0A0B0F 0%, #1a1c25 100%)' }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#2563EB' }}>
            <Zap size={15} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.1rem', color: '#FFFFFF' }}>PoloCraft</span>
        </div>

        <div className="relative">
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '2.8rem', color: '#FFFFFF', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 16 }}>
            Diseña polos<br />
            <span style={{ color: '#60A5FA' }}>únicos.</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 360 }}>
            Personaliza con tu logo, colores y texto. Visualiza en 3D antes de ordenar.
          </p>

          <div className="mt-10 flex flex-col gap-3">
            {['Mockup 3D en tiempo real', 'Más de 7 materiales premium', 'Delivery en 3–5 días hábiles'].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(37,99,235,0.3)' }}>
                  <ArrowRight size={10} color="#60A5FA" />
                </div>
                <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>© 2026 PoloCraft. Lima, Perú.</p>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[420px]">
          {/* Tabs */}
          {mode !== 'forgot' && (
            <div className="flex rounded-xl p-1 mb-8" style={{ backgroundColor: 'var(--muted)' }}>
              {(['login', 'register'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(null); setNotice(null); }}
                  className="flex-1 py-2.5 rounded-lg transition-all"
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    backgroundColor: mode === m ? 'var(--card)' : 'transparent',
                    color: mode === m ? 'var(--foreground)' : 'var(--muted-foreground)',
                    boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {m === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </button>
              ))}
            </div>
          )}

          {/* Forgot */}
          {mode === 'forgot' && (
            <div>
              <button onClick={() => setMode('login')} style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', marginBottom: 24, background: 'none', border: 'none', cursor: 'pointer' }}>
                ← Volver al inicio de sesión
              </button>
              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', color: 'var(--foreground)', letterSpacing: '-0.02em', marginBottom: 8 }}>
                ¿Olvidaste tu contraseña?
              </h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)', marginBottom: 28 }}>
                Te enviaremos un enlace para restablecer tu contraseña.
              </p>
              {sent ? (
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0' }}>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#166534' }}>¡Correo enviado! Revisa tu bandeja.</p>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="flex flex-col gap-4">
                  <ErrorBox />
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                    <input type="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} required />
                  </div>
                  <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 }}>
                    {busy ? 'Enviando…' : 'Enviar enlace'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Login */}
          {mode === 'login' && (
            <div>
              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', color: 'var(--foreground)', letterSpacing: '-0.02em', marginBottom: 4 }}>
                Bienvenido de vuelta
              </h1>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: 28 }}>Ingresa a tu cuenta para continuar</p>

              <NoticeBox />
              <ErrorBox />

              {/* Social */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Google', bg: '#FFFFFF', color: '#3C4043' },
                  { label: 'Facebook', bg: '#1877F2', color: '#FFFFFF' },
                ].map((s) => (
                  <button
                    key={s.label}
                    className="py-2.5 rounded-xl flex items-center justify-center gap-2"
                    style={{ backgroundColor: s.bg, color: s.color, border: '1.5px solid var(--border)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {s.label === 'Google' ? (
                      <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={s.color}><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    )}
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-5">
                <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>o continúa con email</span>
                <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type={showPass ? 'text' : 'password'} placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setMode('forgot')} style={{ fontSize: '0.8rem', fontWeight: 600, color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer' }}>
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl transition-all hover:opacity-90" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 }}>
                  {busy ? 'Ingresando…' : 'Iniciar sesión'}
                </button>
              </form>
            </div>
          )}

          {/* Register */}
          {mode === 'register' && (
            <div>
              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', color: 'var(--foreground)', letterSpacing: '-0.02em', marginBottom: 4 }}>
                Crea tu cuenta
              </h1>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: 28 }}>Únete a miles de clientes satisfechos</p>

              <ErrorBox />

              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type="text" placeholder="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} required />
                </div>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} required />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type={showPass ? 'text' : 'password'} placeholder="Crea una contraseña" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 44 }} required />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="flex items-start gap-2.5">
                  <input type="checkbox" id="terms" required style={{ marginTop: 3, accentColor: 'var(--primary)', flexShrink: 0 }} />
                  <label htmlFor="terms" style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Acepto los <a href="#" style={{ color: '#2563EB' }}>Términos de servicio</a> y la <a href="#" style={{ color: '#2563EB' }}>Política de privacidad</a>
                  </label>
                </div>

                <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl transition-all hover:opacity-90" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 }}>
                  {busy ? 'Creando cuenta…' : 'Crear cuenta'}
                </button>
              </form>

              <div className="flex items-center gap-3 my-5">
                <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>o regístrate con</span>
                <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {['Google', 'Facebook'].map((s) => (
                  <button key={s} className="py-2.5 rounded-xl" style={{ border: '1.5px solid var(--border)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground)', backgroundColor: 'var(--card)', cursor: 'pointer' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-center" style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
            {mode === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); setNotice(null); }}
              style={{ color: '#2563EB', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
            >
              {mode === 'login' ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
