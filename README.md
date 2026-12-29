# MeuBolso

Aplicativo web de controle financeiro pessoal, para computador e navegador do celular.
Feito com React Native Web (Expo SDK 57), TypeScript e Supabase.

## O que faz

- Receitas, despesas e transferências por categoria, com busca e filtros
- Várias contas, e cartões de crédito com limite, faturas e pagamento
- Contas fixas e compras parceladas, lançadas automaticamente
- Limite mensal por categoria e metas de economia
- Relatórios por categoria e evolução de 6 meses
- Contas e faturas a vencer em destaque na página inicial

O app só registra: não se conecta a bancos nem movimenta dinheiro.

## Como rodar

Requer Node.js 22.13 ou mais novo e um projeto no [Supabase](https://supabase.com).

1. `npm install`
2. No painel do Supabase, abra o SQL Editor e execute os arquivos de `supabase/migrations`, na ordem do nome.
3. Copie `.env.example` para `.env` e preencha a URL e a chave publishable.
4. Em Authentication > URL Configuration, use `http://localhost:8081` como Site URL e
   adicione `http://localhost:8081/reset-password` em Redirect URLs.
5. `npm start` e abra `http://localhost:8081`.

## Como publicar (Vercel)

1. Importe o repositório na Vercel. O `vercel.json` já define o build e as rotas.
2. Cadastre `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em Environment Variables.
3. No Supabase, troque o Site URL pelo endereço publicado e adicione `https://<endereço>/reset-password`
   em Redirect URLs.

`npm run build` gera a mesma versão de produção na pasta `dist`.

## Segurança

| Risco | Proteção |
|---|---|
| Uma pessoa ver os dados de outra | RLS em todas as tabelas; as chaves estrangeiras incluem `user_id` |
| Encher ou travar o banco | Limites de tamanho, valor, data e quantidade de registros por pessoa |
| Código malicioso na página | CSP no `vercel.json`, restrita ao seu Supabase por `scripts/proteger-build.mjs` |
| Chave secreta publicada por engano | O build falha se encontrar `sb_secret_` ou `service_role` |
| Computador esquecido aberto | A sessão termina após 30 minutos sem uso (`src/lib/inatividade.ts`) |
| Sessão roubada | Trocar a senha desconecta os outros aparelhos; excluir a conta exige a senha |

No painel do Supabase, em Authentication, confira:

- **Allow new users to sign up** desligado depois de criar as contas que você quer.
- **Confirm email** ligado.
- **Minimum password length** em 12. O app já exige, mas só o servidor garante.
- **Secure password change** ligado.
- **Redirect URLs** só com os endereços exatos do app, sem `*`.

Antes de publicar, rode `npm audit`. Os `overrides` do `package.json` corrigem dependências do Expo;
reveja-os ao atualizar o SDK.

## Como está organizado

| Pasta | Conteúdo |
|---|---|
| `src/app` | Telas (Expo Router) |
| `src/components` | Design system (`ui`), formulários e gráficos |
| `src/contexts` | Sessão e dados compartilhados |
| `src/services` | Todo o acesso ao Supabase |
| `src/lib` | Regras puras: dinheiro, datas e faturas |
| `supabase/migrations` | Tabelas, regras de acesso, funções e visões |

Convenções importantes:

- Valores são inteiros em **centavos**; datas são texto `AAAA-MM-DD`.
- O RLS garante que cada pessoa só acessa os próprios dados.
- Depois de qualquer alteração, chame `recarregar()` (o hook `useAcao` já faz isso).
