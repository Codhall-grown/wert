// Cliente único de Supabase para toda la aplicación.
// Lee las credenciales desde variables de entorno de Vite (prefijo VITE_).
// Crea el archivo `.env` (copia de `.env.example`) con:
//   VITE_SUPABASE_URL=...
//   VITE_SUPABASE_ANON_KEY=...
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Si faltan las variables, avisamos en consola pero usamos un placeholder válido
// para que la app no se rompa en blanco antes de configurar Supabase.
if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    '[PoloCraft] Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. ' +
      'Copia .env.example a .env y completa tus credenciales de Supabase.',
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      // La sesión se guarda en localStorage y sobrevive a recargas del navegador.
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

// Indica si las credenciales reales están presentes (útil para mensajes de UI).
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
