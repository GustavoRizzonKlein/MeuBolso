-- MeuBolso: estrutura inicial.
-- Todo valor é guardado em centavos (bigint), sempre positivo; o `tipo` define o sentido.
-- Toda tabela tem `user_id`, e o RLS só deixa cada pessoa ver e alterar as próprias linhas.
-- As chaves estrangeiras incluem `user_id`: não dá para apontar para um registro de outra pessoa.

-- ---------------------------------------------------------------- tabelas

create table public.contas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  tipo text not null check (tipo in ('corrente', 'poupanca', 'carteira', 'investimento', 'cartao')),
  saldo_inicial_centavos bigint not null default 0,
  limite_centavos bigint check (limite_centavos >= 0),
  dia_fechamento smallint check (dia_fechamento between 1 and 31),
  dia_vencimento smallint check (dia_vencimento between 1 and 31),
  arquivada boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  constraint contas_cartao_completo check (
    (tipo = 'cartao' and saldo_inicial_centavos = 0
      and limite_centavos is not null and dia_fechamento is not null and dia_vencimento is not null)
    or (tipo <> 'cartao'
      and limite_centavos is null and dia_fechamento is null and dia_vencimento is null)
  )
);

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 40),
  tipo text not null check (tipo in ('receita', 'despesa')),
  icone text not null default 'tag',
  created_at timestamptz not null default now(),
  unique (id, user_id, tipo),
  unique (user_id, tipo, nome)
);

create table public.recorrencias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('receita', 'despesa')),
  descricao text not null check (char_length(btrim(descricao)) between 1 and 120),
  valor_centavos bigint not null check (valor_centavos > 0),
  conta_id uuid not null,
  categoria_id uuid,
  frequencia text not null default 'mensal' check (frequencia in ('semanal', 'mensal', 'anual')),
  inicio date not null,
  -- Nulo = conta fixa, sem fim. Preenchido = compra parcelada.
  total_parcelas smallint check (total_parcelas between 2 and 120),
  -- Quantas ocorrências já viraram lançamento. Apagar um lançamento não o recria.
  geradas integer not null default 0,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (conta_id, user_id) references public.contas (id, user_id),
  foreign key (categoria_id, user_id, tipo) references public.categorias (id, user_id, tipo)
    on delete set null (categoria_id)
);

create table public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('receita', 'despesa', 'transferencia')),
  descricao text not null check (char_length(btrim(descricao)) between 1 and 120),
  valor_centavos bigint not null check (valor_centavos > 0),
  data date not null,
  conta_id uuid not null,
  conta_destino_id uuid,
  categoria_id uuid,
  pago boolean not null default true,
  -- Mês (dia 1) em que vence a fatura do cartão. Preenchido por gatilho.
  fatura_mes date,
  recorrencia_id uuid,
  parcela_numero integer,
  created_at timestamptz not null default now(),
  foreign key (conta_id, user_id) references public.contas (id, user_id),
  foreign key (conta_destino_id, user_id) references public.contas (id, user_id),
  foreign key (categoria_id, user_id, tipo) references public.categorias (id, user_id, tipo)
    on delete set null (categoria_id),
  foreign key (recorrencia_id, user_id) references public.recorrencias (id, user_id)
    on delete set null (recorrencia_id),
  constraint lancamentos_transferencia check (
    (tipo = 'transferencia' and conta_destino_id is not null
      and conta_destino_id <> conta_id and categoria_id is null)
    or (tipo <> 'transferencia' and conta_destino_id is null)
  )
);

create table public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  categoria_id uuid not null,
  tipo text not null default 'despesa' check (tipo = 'despesa'),
  limite_centavos bigint not null check (limite_centavos > 0),
  created_at timestamptz not null default now(),
  unique (user_id, categoria_id),
  foreign key (categoria_id, user_id, tipo) references public.categorias (id, user_id, tipo)
    on delete cascade
);

create table public.metas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  valor_alvo_centavos bigint not null check (valor_alvo_centavos > 0),
  valor_atual_centavos bigint not null default 0 check (valor_atual_centavos >= 0),
  prazo date,
  created_at timestamptz not null default now()
);

create index contas_user_idx on public.contas (user_id);
create index recorrencias_user_idx on public.recorrencias (user_id);
create index recorrencias_conta_idx on public.recorrencias (conta_id);
create index lancamentos_user_data_idx on public.lancamentos (user_id, data desc);
create index lancamentos_conta_idx on public.lancamentos (conta_id, fatura_mes);
create index lancamentos_destino_idx on public.lancamentos (conta_destino_id);
create index lancamentos_categoria_idx on public.lancamentos (categoria_id);
create index lancamentos_recorrencia_idx on public.lancamentos (recorrencia_id);
create index metas_user_idx on public.metas (user_id);

-- ---------------------------------------------------------------- regras de acesso

do $$
declare
  tabela text;
begin
  foreach tabela in array array['contas', 'categorias', 'recorrencias', 'lancamentos', 'orcamentos', 'metas'] loop
    execute format('alter table public.%I enable row level security', tabela);
    execute format('revoke all on public.%I from anon, public', tabela);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tabela);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      tabela || '_do_dono', tabela);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- funções

/** Data de hoje no Brasil (o servidor roda em UTC). */
create function public.hoje()
returns date language sql stable set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

/**
 * Mês da fatura em que uma compra entra. Compras a partir do dia de fechamento
 * vão para a fatura seguinte; se o vencimento vem antes do fechamento no
 * calendário, a fatura vence no mês posterior ao que fechou.
 */
create function public.calcular_fatura_mes(p_data date, p_fechamento integer, p_vencimento integer)
returns date language sql immutable set search_path = ''
as $$
  select (date_trunc('month', p_data::timestamp)
    + make_interval(months =>
        (case when extract(day from p_data) >= p_fechamento then 1 else 0 end)
        + (case when p_vencimento <= p_fechamento then 1 else 0 end)))::date
$$;

create function public.preparar_lancamento()
returns trigger language plpgsql set search_path = ''
as $$
declare
  origem public.contas;
  destino public.contas;
begin
  -- Editar só a descrição não pode mudar a fatura de uma compra antiga.
  if tg_op = 'UPDATE'
    and new.tipo = old.tipo and new.data = old.data and new.conta_id = old.conta_id
    and new.conta_destino_id is not distinct from old.conta_destino_id
    and new.fatura_mes is not distinct from old.fatura_mes
    and new.pago = old.pago then
    return new;
  end if;

  select * into origem from public.contas where id = new.conta_id and user_id = new.user_id;

  if new.tipo = 'transferencia' then
    if origem.tipo = 'cartao' then
      raise exception 'Um cartão não pode ser a origem de uma transferência.' using errcode = 'check_violation';
    end if;
    select * into destino from public.contas where id = new.conta_destino_id and user_id = new.user_id;
    if destino.tipo = 'cartao' then
      new.fatura_mes := date_trunc('month', coalesce(new.fatura_mes, new.data)::timestamp)::date;
    else
      new.fatura_mes := null;
    end if;
  elsif origem.tipo = 'cartao' then
    new.fatura_mes := public.calcular_fatura_mes(new.data, origem.dia_fechamento, origem.dia_vencimento);
    -- No cartão, quem fica pendente é a fatura, não a compra.
    new.pago := true;
  else
    new.fatura_mes := null;
  end if;
  return new;
end;
$$;

create trigger lancamentos_preparar
  before insert or update on public.lancamentos
  for each row execute function public.preparar_lancamento();

/**
 * Transforma contas fixas e parceladas em lançamentos até `p_ate`.
 * Pode ser chamada quantas vezes for: `geradas` impede duplicação.
 * Parceladas são geradas por inteiro, para o limite do cartão refletir a compra toda.
 */
create function public.gerar_recorrencias(p_ate date)
returns integer language plpgsql security invoker set search_path = ''
as $$
declare
  r public.recorrencias;
  ate date := least(p_ate, (public.hoje() + interval '13 months')::date);
  dia date;
  n integer;
  criados integer := 0;
begin
  for r in
    select * from public.recorrencias
    where ativa and user_id = (select auth.uid())
      and (total_parcelas is null or geradas < total_parcelas)
    for update
  loop
    n := r.geradas;
    loop
      exit when r.total_parcelas is not null and n >= r.total_parcelas;
      -- Sempre a partir do início: 31/jan -> 28/fev -> 31/mar.
      dia := (r.inicio + case r.frequencia
        when 'semanal' then make_interval(weeks => n)
        when 'anual' then make_interval(years => n)
        else make_interval(months => n) end)::date;
      exit when r.total_parcelas is null and dia > ate;

      insert into public.lancamentos
        (user_id, tipo, descricao, valor_centavos, data, conta_id, categoria_id, pago, recorrencia_id, parcela_numero)
      values
        (r.user_id, r.tipo,
          case when r.total_parcelas is null then r.descricao
            else format('%s (%s/%s)', left(r.descricao, 110), n + 1, r.total_parcelas) end,
          r.valor_centavos, dia, r.conta_id, r.categoria_id, false, r.id, n + 1);
      n := n + 1;
      criados := criados + 1;
    end loop;
    if n <> r.geradas then
      update public.recorrencias set geradas = n where id = r.id;
    end if;
  end loop;
  return criados;
end;
$$;

/** Encerra uma recorrência e apaga o que ainda não aconteceu. O histórico fica. */
create function public.encerrar_recorrencia(p_id uuid)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  delete from public.lancamentos l
    using public.contas c
    where l.recorrencia_id = p_id and c.id = l.conta_id
      and l.data > public.hoje() and (not l.pago or c.tipo = 'cartao');
  delete from public.recorrencias where id = p_id;
end;
$$;

/** Soma (ou retira, se negativo) um valor da meta, sem risco de perder aportes simultâneos. */
create function public.aportar_meta(p_id uuid, p_valor_centavos bigint)
returns void language sql security invoker set search_path = ''
as $$
  update public.metas
  set valor_atual_centavos = greatest(0, valor_atual_centavos + p_valor_centavos)
  where id = p_id;
$$;

/** Apaga a conta de quem chamou; os dados vão junto (on delete cascade). */
create function public.excluir_minha_conta()
returns void language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()) $$;

/** Categorias iniciais e uma carteira para cada pessoa que se cadastra. */
create function public.preparar_novo_usuario()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.categorias (user_id, nome, tipo, icone) values
    (new.id, 'Mercado', 'despesa', 'cart'),
    (new.id, 'Alimentação fora', 'despesa', 'food'),
    (new.id, 'Moradia', 'despesa', 'home'),
    (new.id, 'Contas da casa', 'despesa', 'bolt'),
    (new.id, 'Transporte', 'despesa', 'car'),
    (new.id, 'Saúde', 'despesa', 'health'),
    (new.id, 'Educação', 'despesa', 'school'),
    (new.id, 'Lazer', 'despesa', 'fun'),
    (new.id, 'Compras', 'despesa', 'bag'),
    (new.id, 'Assinaturas', 'despesa', 'play'),
    (new.id, 'Outras despesas', 'despesa', 'tag'),
    (new.id, 'Salário', 'receita', 'work'),
    (new.id, 'Renda extra', 'receita', 'plus'),
    (new.id, 'Rendimentos', 'receita', 'savings'),
    (new.id, 'Outras receitas', 'receita', 'tag');
  insert into public.contas (user_id, nome, tipo) values (new.id, 'Carteira', 'carteira');
  return new;
end;
$$;

create trigger preparar_novo_usuario
  after insert on auth.users
  for each row execute function public.preparar_novo_usuario();

-- ---------------------------------------------------------------- visões
-- security_invoker: as visões respeitam o RLS de quem consulta.

create view public.contas_com_saldo with (security_invoker = true) as
select c.*,
  (c.saldo_inicial_centavos + coalesce((
    select sum(case
      when l.tipo = 'receita' then l.valor_centavos
      when l.tipo = 'despesa' then -l.valor_centavos
      when l.conta_destino_id = c.id then l.valor_centavos
      else -l.valor_centavos end)
    from public.lancamentos l
    left join public.recorrencias r on r.id = l.recorrencia_id
    where (l.conta_id = c.id or l.conta_destino_id = c.id)
      and l.pago
      -- Parcelas futuras já ocupam o limite do cartão; assinaturas futuras, não.
      and (c.tipo <> 'cartao' or l.data <= public.hoje() or r.id is null or r.total_parcelas is not null)
  ), 0))::bigint as saldo_centavos
from public.contas c;

create view public.faturas with (security_invoker = true) as
select l.cartao_id, l.fatura_mes,
  sum(l.total)::bigint as total_centavos,
  sum(l.pago)::bigint as pago_centavos
from (
  select conta_id as cartao_id, fatura_mes,
    case when tipo = 'despesa' then valor_centavos else -valor_centavos end as total, 0 as pago
  from public.lancamentos where fatura_mes is not null and tipo <> 'transferencia'
  union all
  select conta_destino_id, fatura_mes, 0, valor_centavos
  from public.lancamentos where fatura_mes is not null and tipo = 'transferencia' and pago
) l
group by l.cartao_id, l.fatura_mes;

/** Total por mês, tipo e categoria. Transferências não são gasto nem ganho. */
create view public.resumo_mensal with (security_invoker = true) as
select date_trunc('month', data::timestamp)::date as mes, tipo, categoria_id,
  sum(valor_centavos)::bigint as total_centavos
from public.lancamentos
where tipo <> 'transferencia'
group by 1, 2, 3;

-- ---------------------------------------------------------------- permissões

revoke all on public.contas_com_saldo, public.faturas, public.resumo_mensal from anon, public;
grant select on public.contas_com_saldo, public.faturas, public.resumo_mensal to authenticated;

revoke all on function public.hoje(), public.calcular_fatura_mes(date, integer, integer),
  public.gerar_recorrencias(date), public.encerrar_recorrencia(uuid),
  public.aportar_meta(uuid, bigint), public.excluir_minha_conta(),
  public.preparar_lancamento(), public.preparar_novo_usuario()
  from public, anon;
revoke all on function public.preparar_lancamento(), public.preparar_novo_usuario() from authenticated;
grant execute on function public.hoje(), public.calcular_fatura_mes(date, integer, integer),
  public.gerar_recorrencias(date), public.encerrar_recorrencia(uuid),
  public.aportar_meta(uuid, bigint), public.excluir_minha_conta()
  to authenticated;
