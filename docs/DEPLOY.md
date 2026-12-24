# Deploy do FORGE na Vercel

Guia para publicar o FORGE em produção. O app é um Next.js 16 (App Router),
detectado automaticamente pela Vercel — não precisa de `vercel.json`.

## Pré-requisitos

- Conta na Vercel.
- Uma destas formas de enviar o código:
  - **GitHub** (recomendado): repositório no GitHub conectado à Vercel (deploy automático a cada push); ou
  - **Vercel CLI**: `npm i -g vercel@latest`, depois `vercel login`.

> Hoje o repositório é só local (sem remoto). Para o caminho GitHub, crie o
> repositório e faça o push antes.

## 1. Variáveis de ambiente (Vercel → Project → Settings → Environment Variables)

Defina para **Production** (e **Preview**, se usar previews). As `NEXT_PUBLIC_*`
são embutidas no bundle **no build**, então precisam existir antes do deploy.

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://buwwviktgmktxmtrkmqh.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | a publishable key (`sb_publishable_...`) |
| `NEXT_PUBLIC_SITE_URL` | o domínio de produção, ex.: `https://forge.vercel.app` |

**Nunca** adicione a `service_role` nem a senha do banco — o app não as usa.

## 2. Ajustes no Supabase para produção (painel)

Authentication → **URL Configuration**:
- **Site URL:** o domínio de produção (o mesmo de `NEXT_PUBLIC_SITE_URL`).
- **Redirect URLs:** inclua `https://<seu-dominio>/**` (mantenha
  `http://localhost:3000/**` para o desenvolvimento).

Authentication → Providers → **Email**:
- Ative **Confirm email** se quiser a confirmação obrigatória (hoje está
  desligada no projeto hospedado; o `supabase/config.jsonc` só vale no local).

## 3. Deploy

**GitHub:** importe o repositório na Vercel (New Project → selecione o repo).
Framework Preset: **Next.js** (automático). Deploy.

**CLI:** na raiz do projeto, `vercel` (preview) e depois `vercel --prod`.

A Vercel roda `npm install` e `npm run build` automaticamente (Node 22+).

## 4. Depois do deploy

- Acesse o domínio e teste cadastro → confirmação (se ativada) → login.
- Confirme que `NEXT_PUBLIC_SITE_URL` aponta para o domínio real (os e-mails de
  confirmação e recuperação redirecionam para ele).
- Rode os fluxos principais (ficha, treino, corrida, estatísticas).

## Observações

- Migrations: já aplicadas no projeto hospedado via conector. Para um novo
  ambiente, use `supabase link` + `supabase db push` (requer a senha do banco).
- O arquivo `.env.local` é ignorado pelo git e serve só para desenvolvimento.
- Build de produção verificado localmente (`npm run build`).
