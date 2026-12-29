import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { getSupabase, supabaseConfigurado } from '@/lib/supabase';
import { ficouSemUso, registrarUso } from '@/lib/inatividade';
import { paraUsuario, sair, type Usuario } from '@/services/auth-service';

type Estado = { usuario: Usuario | null; carregando: boolean; /** A última sessão terminou por falta de uso. */ expirou: boolean };

const AuthContext = createContext<Estado | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(supabaseConfigurado);

  const [expirou, setExpirou] = useState(false);
  const usuarioId = usuario?.id;

  useEffect(() => {
    if (!supabaseConfigurado) return;
    const { auth } = getSupabase();

    // Dispara INITIAL_SESSION ao abrir, e depois a cada entrada, saída ou troca de dados.
    const { data } = auth.onAuthStateChange((_evento, sessao) => {
      // Vale para qualquer evento: ao recarregar a página, o Supabase também avisa SIGNED_IN.
      if (sessao && ficouSemUso()) {
        setExpirou(true);
        // Fora do callback: chamar o Supabase aqui dentro trava o cliente.
        setTimeout(() => void sair().catch(() => undefined).then(() => setCarregando(false)), 0);
        return;
      }
      if (sessao) setExpirou(false);
      setUsuario(sessao ? paraUsuario(sessao.user) : null);
      setCarregando(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  // Computador esquecido aberto: sem uso por um tempo, a sessão termina.
  useEffect(() => {
    if (!usuarioId) return;
    let saindo = false;
    const conferir = () => {
      if (saindo || !ficouSemUso()) return saindo;
      saindo = true;
      setExpirou(true);
      void sair().catch(() => undefined);
      return true;
    };
    // Confere antes de registrar: o primeiro toque depois de horas não pode renovar a sessão.
    const usar = () => {
      if (!conferir()) registrarUso();
    };
    const relogio = setInterval(conferir, 15_000);
    const eventos = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    eventos.forEach((evento) => window.addEventListener(evento, usar, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', conferir);
    usar();
    return () => {
      clearInterval(relogio);
      eventos.forEach((evento) => window.removeEventListener(evento, usar, { capture: true }));
      document.removeEventListener('visibilitychange', conferir);
    };
  }, [usuarioId]);

  const valor = useMemo(() => ({ usuario, carregando, expirou }), [usuario, carregando, expirou]);
  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth() {
  const contexto = use(AuthContext);
  if (!contexto) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return contexto;
}
