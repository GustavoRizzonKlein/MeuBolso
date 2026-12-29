# MeuBolso

App de controle financeiro pessoal para Android, iPhone e web. Expo SDK 57, TypeScript e Supabase.

## O que faz

- Receitas, despesas e transferências por categoria, com busca e filtros
- Várias contas, e cartões de crédito com limite, faturas e pagamento
- Contas fixas e compras parceladas, lançadas automaticamente
- Limite mensal por categoria e metas de economia
- Relatórios por categoria e evolução de 6 meses
- Lembretes de vencimento no celular (agendados no aparelho, sem servidor)

O app só registra: não se conecta a bancos nem movimenta dinheiro.

## Como rodar

Requer Node.js 22.13 ou mais novo e um projeto no [Supabase](https://supabase.com).

1. `npm install`
2. No painel do Supabase, abra o SQL Editor e execute o arquivo de `supabase/migrations`.
3. Copie `.env.example` para `.env` e preencha a URL e a chave publishable.
4. Em Authentication > URL Configuration, libere os endereços de retorno da recuperação de senha:
   `meubolso://reset-password` e, na web, `http://localhost:8081/reset-password`.
5. `npm start` e pressione `w` (web) ou leia o QR code com o Expo Go.

## Como está organizado

| Pasta | Conteúdo |
|---|---|
| `src/app` | Telas (Expo Router) |
| `src/components` | Design system (`ui`), formulários e gráficos |
| `src/contexts` | Sessão e dados compartilhados |
| `src/services` | Todo o acesso ao Supabase e às notificações |
| `src/lib` | Regras puras: dinheiro, datas e faturas |
| `supabase/migrations` | Tabelas, regras de acesso, funções e visões |

Convenções importantes:

- Valores são inteiros em **centavos**; datas são texto `AAAA-MM-DD`.
- O RLS garante que cada pessoa só acessa os próprios dados.
- Depois de qualquer alteração, chame `recarregar()` (o hook `useAcao` já faz isso).
