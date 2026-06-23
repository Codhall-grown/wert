import React, { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import type { Session } from '@supabase/supabase-js';
import { Navbar } from './components/Navbar';
import { loadJSON, saveJSON } from './lib/storage';
import { supabase } from './lib/supabase';

export interface CartItem {
  id: string;
  modelName: string;
  type: 'deportivo' | 'casual' | 'corporativo';
  material: string;
  color: string;
  colorHex: string;
  size: string;
  qty: number;
  price: number;
  customText?: string;
  // ── Diseño personalizado (Fase 3) ──
  previewUrl?: string;   // imagen PNG del diseño (URL pública o data URL)
  designId?: string;     // id del diseño guardado en Supabase
  customDesign?: boolean;
}

export type UserRole = 'cliente' | 'admin';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResult {
  error: string | null;
  // En registro: true si Supabase requiere confirmación por correo (sin sesión activa).
  needsConfirmation?: boolean;
}

interface AppCtx {
  // ── Carrito (Fase 0, persistido en localStorage) ──
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;

  // ── Autenticación real (Fase 1, Supabase) ──
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthResult>;
}

const Ctx = createContext<AppCtx>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  clearCart: () => {},
  user: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  resetPassword: async () => ({ error: null }),
});

export const useApp = () => useContext(Ctx);

// Traduce errores comunes de Supabase a mensajes en español.
function translateAuthError(message?: string): string {
  if (!message) return 'Ocurrió un error. Inténtalo de nuevo.';
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (m.includes('email not confirmed')) return 'Debes confirmar tu correo antes de iniciar sesión.';
  if (m.includes('user already registered')) return 'Este correo ya está registrado.';
  if (m.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (m.includes('unable to validate email address')) return 'El correo no tiene un formato válido.';
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.';
  return message;
}

export function Root() {
  // ── Carrito: idéntico a Fase 0, persiste entre recargas ──
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON<CartItem[]>('cart', []));
  useEffect(() => {
    saveJSON('cart', cart);
  }, [cart]);

  const addToCart = (item: CartItem) =>
    setCart((p) => {
      const existing = p.find((i) => i.id === item.id);
      if (existing) return p.map((i) => (i.id === item.id ? { ...i, qty: i.qty + item.qty } : i));
      return [...p, item];
    });

  const removeFromCart = (id: string) => setCart((p) => p.filter((i) => i.id !== id));
  const updateQty = (id: string, qty: number) =>
    setCart((p) => p.map((i) => (i.id === id ? { ...i, qty } : i)));
  const clearCart = () => setCart([]);

  // ── Sesión real de Supabase ──
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // 1) Recupera la sesión existente y se suscribe a los cambios de auth.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  // 2) Cuando hay sesión, carga el perfil (nombre + rol) desde la tabla profiles.
  useEffect(() => {
    if (!session) return;
    let active = true;

    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('name, role')
        .eq('id', session.user.id)
        .single();

      if (!active) return;

      const metaName = (session.user.user_metadata as { name?: string } | null)?.name;
      setUser({
        id: session.user.id,
        email: session.user.email ?? '',
        name: data?.name || metaName || session.user.email || 'Usuario',
        role: data?.role === 'admin' ? 'admin' : 'cliente',
      });
      if (error) {
        // eslint-disable-next-line no-console
        console.warn('[PoloCraft] No se pudo cargar el perfil:', error.message);
      }
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [session]);

  // ── Acciones de autenticación ──
  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? translateAuthError(error.message) : null };
  };

  const signUp = async (name: string, email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: translateAuthError(error.message) };
    // Si no hay sesión, Supabase requiere confirmación por correo.
    return { error: null, needsConfirmation: !data.session };
  };

  const signOut = async (): Promise<void> => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const resetPassword = async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    return { error: error ? translateAuthError(error.message) : null };
  };

  return (
    <Ctx.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        user,
        loading,
        signIn,
        signUp,
        signOut,
        resetPassword,
      }}
    >
      <div
        className="min-h-screen"
        style={{ backgroundColor: 'var(--background)', fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        <Navbar />
        <Outlet />
      </div>
    </Ctx.Provider>
  );
}
