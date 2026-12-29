import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { getSupabase, supabaseConfigurado } from '@/lib/supabase';
import { paraUsuario, type Usuario } from '@/services/auth-service';

type Estado = { usuario: Usuario | null; carregando: boolean };

const AuthContext = createContext<Estado | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(supabaseConfigurado);

  useEffect(() => {
    if (!supabaseConfigurado) return;
    const { auth } = getSupabase();

    // Dispara INITIAL_SESSION ao abrir, e depois a cada entrada, saída ou troca de dados.
    const { data } = auth.onAuthStateChange((_evento, sessao) => {
      setUsuario(sessao ? paraUsuario(sessao.user) : null);
      setCarregando(false);
    });

    // No celular, o token só deve se renovar com o app aberto.
    const appState = Platform.OS === 'web' ? null : AppState.addEventListener('change', (estado) => {
      if (estado === 'active') void auth.startAutoRefresh();
      else void auth.stopAutoRefresh();
    });

    return () => {
      data.subscription.unsubscribe();
      appState?.remove();
    };
  }, []);

  const valor = useMemo(() => ({ usuario, carregando }), [usuario, carregando]);
  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth() {
  const contexto = use(AuthContext);
  if (!contexto) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return contexto;
}
