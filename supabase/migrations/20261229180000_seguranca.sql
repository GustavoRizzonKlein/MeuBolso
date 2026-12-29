-- MeuBolso: reforço de segurança. Execute depois de 20261229120000_estrutura_inicial.sql.
-- O RLS já isola cada pessoa. Aqui entram os limites que impedem alguém com login
-- de encher o banco ou travar o servidor, e a confirmação de senha para excluir a conta.

begin;

-- ---------------------------------------------------------------- permissões mínimas
-- O Supabase concede tudo por padrão a quem está logado, inclusive TRUNCATE, que ignora o RLS.

do $$
declare
  tabela text;
begin
  foreach tabela in array array['contas', 'categorias', 'recorrencias', 'lancamentos', 'orcamentos', 'metas'] loop
    execute format('revoke all on public.%I from anon, authenticated, public', tabela);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tabela);
  end loop;
end;
$$;

revoke all on public.contas_com_saldo, public.faturas, public.resumo_mensal from anon, authenticated, public;
grant select on public.contas_com_saldo, public.faturas, public.resumo_mensal to authenticated;

-- ---------------------------------------------------------------- limites por campo
-- Os limites antigos ignoravam espaços nas pontas: dava para gravar um nome de vários MB.
-- Valores: até R$ 1 bilhão. Datas: de 2000 a 2100, o que também barra 'infinity'.

alter table public.contas
  add constraint contas_nome_tamanho check (char_length(nome) <= 60),
  add constraint contas_saldo_faixa check (saldo_inicial_centavos between -100000000000 and 100000000000),
  add constraint contas_limite_faixa check (limite_centavos <= 100000000000);

alter table public.categorias
  add constraint categorias_nome_tamanho check (char_length(nome) <= 40),
  add constraint categorias_icone_tamanho check (char_length(icone) between 1 and 30);

alter table public.recorrencias
  add constraint recorrencias_descricao_tamanho check (char_length(descricao) <= 120),
  add constraint recorrencias_valor_faixa check (valor_centavos <= 100000000000),
  add constraint recorrencias_inicio_faixa check (inicio between date '2000-01-01' and date '2100-12-31'),
  add constraint recorrencias_geradas_faixa check (geradas between 0 and 10000);

alter table public.lancamentos
  add constraint lancamentos_descricao_tamanho check (char_length(descricao) <= 120),
  add constraint lancamentos_valor_faixa check (valor_centavos <= 100000000000),
  -- Folga no fim: parcelas de uma recorrência podem passar de 2100.
  add constraint lancamentos_data_faixa check (data between date '2000-01-01' and date '2230-12-31'),
  add constraint lancamentos_fatura_faixa check (fatura_mes between date '2000-01-01' and date '2231-12-31');

alter table public.orcamentos
  add constraint orcamentos_limite_faixa check (limite_centavos <= 100000000000);

alter table public.metas
  add constraint metas_nome_tamanho check (char_length(nome) <= 60),
  add constraint metas_alvo_faixa check (valor_alvo_centavos <= 100000000000),
  add constraint metas_atual_faixa check (valor_atual_centavos <= 100000000000),
  add constraint metas_prazo_faixa check (prazo between date '2000-01-01' and date '2100-12-31');

-- ---------------------------------------------------------------- limite de linhas por pessoa

/** Uso: limitar_linhas(máximo). Roda uma vez por comando, então vale também para envios em lote. */
create function public.limitar_linhas()
returns trigger language plpgsql set search_path = ''
as $$
declare
  excedeu boolean;
begin
  execute format(
    'select exists (
       select 1 from (select distinct user_id from novas) n
       where (select count(*) from public.%I t where t.user_id = n.user_id) > $1)',
    tg_table_name) into excedeu using tg_argv[0]::integer;
  if excedeu then
    raise exception 'Você atingiu o limite de % registros deste tipo.', tg_argv[0] using errcode = 'MB001';
  end if;
  return null;
end;
$$;

revoke all on function public.limitar_linhas() from public, anon, authenticated;

create trigger contas_limite after insert on public.contas
  referencing new table as novas for each statement execute function public.limitar_linhas(100);
create trigger categorias_limite after insert on public.categorias
  referencing new table as novas for each statement execute function public.limitar_linhas(200);
create trigger recorrencias_limite after insert on public.recorrencias
  referencing new table as novas for each statement execute function public.limitar_linhas(300);
create trigger lancamentos_limite after insert on public.lancamentos
  referencing new table as novas for each statement execute function public.limitar_linhas(20000);
create trigger orcamentos_limite after insert on public.orcamentos
  referencing new table as novas for each statement execute function public.limitar_linhas(200);
create trigger metas_limite after insert on public.metas
  referencing new table as novas for each statement execute function public.limitar_linhas(100);

-- ---------------------------------------------------------------- exclusão da conta

/**
 * Apaga a conta de quem chamou, só se a senha foi digitada nos últimos 5 minutos.
 * `amr` vem assinado no token e guarda a hora do login; renovar a sessão não a atualiza.
 */
create or replace function public.excluir_minha_conta()
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) as metodo
    where metodo ->> 'method' = 'password'
      and to_timestamp((metodo ->> 'timestamp')::double precision) > now() - interval '5 minutes'
  ) then
    raise exception 'Confirme sua senha para excluir a conta.' using errcode = 'MB002';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

commit;
