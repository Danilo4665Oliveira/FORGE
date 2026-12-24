# CLAUDE.md — FORGE

Documento permanente de contexto e instruções para o Claude Code durante todo o desenvolvimento do FORGE.

**Como usar este arquivo**
- Este arquivo contém apenas decisões **aprovadas**. Propostas ainda não aprovadas ficam em `docs/PROPOSTA-TECNICA.md`.
- Itens marcados **[PENDENTE]** não foram decididos. Não assuma valores: registre a decisão aqui antes de implementar.
- Não documente funcionalidade como concluída antes de implementada.
- Atualize este arquivo sempre que houver mudança importante de arquitetura, stack ou convenções.

**Verificação de ponta a ponta (2026-12-24, conta real):** cadastro → login → sessão → biblioteca (16 do sistema) → criar exercício pessoal → criar ficha → adicionar exercício → iniciar treino a partir da ficha → registrar série → **cronômetro de descanso dispara e conta regressivo**. Dois achados: (1) **bug corrigido** — campos de texto opcionais vazios chegavam como `null` no FormData e o `.optional().or(z.literal(""))` não aceitava `null`; trocado por `.nullish()` em todos os schemas (quebrava qualquer form com opcional vazio). (2) `cacheComponents` desligado — disparava erro de `Date.now()` no `auth.getUser()` do Supabase; o app é todo dinâmico e não precisa dele. (3) **Confirmação de e-mail está OFF no projeto hospedado** (o `enable_confirmations=true` do `config.jsonc` só vale local; o hospedado precisa de ajuste no painel ou `supabase config push`) — login funcionou sem confirmar.

**Estado atual (2026-12-24):** **Etapa 0 concluída. Etapa 1 (Supabase e autenticação) em andamento — código pronto, validação pendente.**

- Etapa 0: projeto Next.js, tema escuro, identidade provisória, PWA preparada, suíte de testes. Commit `4dcf5f3`.
- Etapa 1 (feito): clients Supabase (browser/server), `proxy.ts` com renovação de sessão e proteção de rotas, DAL, telas de login/cadastro/recuperar-senha/redefinir-senha com React Hook Form + Zod, Server Actions, migration `profiles` (trigger + RLS) e teste de RLS (pgTAP). Decisão "código local primeiro": sem as variáveis do Supabase o app roda com autenticação inativa.
- Etapa 1 (conectado ao Supabase hospedado): projeto **FORGE** (`buwwviktgmktxmtrkmqh`, us-east-2, Postgres 17). `.env.local` com URL + publishable key. Migrations `init_profiles` e `harden_profiles_functions` **aplicadas** no banco; advisors de segurança **sem avisos**. Conexão viva verificada: o proxy consulta o Supabase real e `/inicio` sem sessão redireciona para `/login`. typecheck, lint, Vitest (11) e build passam.
- Etapa 1 (**ainda pendente**): teste de RLS automatizado (`supabase test db`) exige Docker; cadastro completo exige clicar no link de confirmação de e-mail (manual); falta adicionar as Redirect URLs no painel do Supabase para recuperação/confirmação. Commit `99369d7`.
- Etapa 2 (biblioteca de exercícios): migrations aplicadas e verificadas (16 exercícios do sistema, RLS confere). Feature `exercises`, páginas `/exercicios` e `/exercicios/novo`. Commit `c6d42d4`.
- Etapa 3 (fichas de treino): migration aplicada e verificada; feature `plans` e páginas de fichas. Commit `5daac3f`.
- Etapa 9 (acabamento — parcial): página `/configuracoes` (editar nome do perfil; **exclusão de conta / LGPD** via RPC `delete_current_user`, SECURITY DEFINER que apaga o próprio auth.users e cascateia todos os dados). Link de configurações no cabeçalho; ícones `icon`/`apple` no metadata. Revisão de contraste: pares em uso passam WCAG AA (texto claro sobre fundo escuro; verde-limão e laranja usados em botões/ícones/links com margem confortável). typecheck, lint, Vitest (56) e build passam. Migration da RPC **aplicada e verificada** (teste com rollback: usuário, perfil e dados zerados após a exclusão). **Nota de advisor (intencional):** `delete_current_user` aparece como SECURITY DEFINER executável por usuários logados — é o design esperado (o usuário apaga só a própria conta via `auth.uid()`, revogada para anon). **Pendências reais da Etapa 9:** deploy de produção na Vercel (depende da sua conta), logotipo e ícones definitivos do PWA (hoje placeholders), upload de imagens de exercícios via Supabase Storage (depende de assets com licença). Não commitado.
- Etapa 8 (estatísticas): cálculos em funções puras (`src/features/stats/compute.ts`: volume = carga×reps, agregação por mês no fuso America/Sao_Paulo) com testes; query `getStats` (totais + séries por mês) e página `/estatisticas` com cartões e gráficos de barras (Recharts) de volume de musculação e distância de corrida por mês. Sem migration. typecheck, lint, Vitest (56) e build passam.
- Etapa 7 (histórico): feature `history` (query unificada de sessões finalizadas + corridas, ordem cronológica) e página `/historico` com filtro (tudo/musculação/corrida) e exclusão com confirmação; musculação linka para a sessão (somente leitura). Sem migration (leitura/exclusão sobre tabelas existentes). typecheck, lint, Vitest (52) e build passam.
- Etapa 6 (treinos intervalados — código pronto): **sequenciador de intervalados** em funções puras (`src/features/timers/interval.ts`) que avança vários segmentos de uma vez na reconciliação, com testes. Migration `running_workouts` (running_workouts, running_workout_segments com check tempo-ou-distância, RLS; + FK `ra_workout_fk` em running_activities) escrita. Feature `workouts` (schemas, queries, actions) e páginas `/corrida/treinos`, `/novo`, `/[id]` (editar segmentos) e `/[id]/executar` (IntervalRunner, que salva uma corrida source=interval). typecheck, lint, Vitest (52) e build passam. Migration **aplicada e verificada** no banco (advisors sem avisos; treino/segmento, check tempo-ou-distância e corrida intervalada via FK conferidos).
- Etapa 5 (corrida manual — código pronto): migration `running_activities` (campos reservados `running_workout_id`/`external_*` para GPS/intervalados/integrações; `source` manual|interval; RLS) escrita; feature `running` (schemas, queries, actions), páginas `/corrida` e `/corrida/nova`, `lib/units.formatDateTimeBR` (fuso America/Sao_Paulo). typecheck, lint, Vitest (44) e build passam. Migration **aplicada e verificada** no banco (advisors sem avisos; corrida registrada, check de intervalado e pace conferidos).
- Etapa 4 (musculação e cronômetros — código pronto): **motor de timers** em funções puras (`src/features/timers/engine.ts`, baseado em timestamps, reconciliável) com testes de relógio controlado, e store Zustand do descanso (persistência em localStorage, reconciliação). Migration `strength_sessions` (strength_sessions, session_exercises, sets; FK compostas, `on delete set null (plan_id)`, índice único de sessão ativa, trigger de visibilidade, RLS) escrita. Feature `sessions` (schemas, queries, actions: iniciar, registrar série com descanso real, adicionar exercício, finalizar) e páginas `/musculacao` e `/musculacao/sessao/[id]` com `RestTimer`. `lib/units` (kg, mm:ss, pace). typecheck, lint, Vitest (40) e build passam. Migration **aplicada e verificada** no banco (grants automáticos, advisors sem avisos; conferido: sessão ativa única, trigger de visibilidade, FKs compostas e registro de séries).

---

## 1. Projeto

FORGE é um aplicativo de acompanhamento de treinos com dois módulos principais: **musculação** e **corrida**, além de **histórico** e **estatísticas**.

- Objetivos de produto e público-alvo: **[PENDENTE]**
- Plataforma: aplicação web responsiva, mobile-first, com PWA preparada para instalação em smartphones.
- Idioma da interface: português brasileiro (pt-BR).
- Expansão comercial é prevista. O modelo de dados não deve assumir uso restrito a um único usuário ou a um único plano.

## 2. Stack tecnológica

Versões instaladas (resolvidas em 2026-12-24; Node 24.18.0, npm 11.16.0):

| Área | Tecnologia | Versão |
|---|---|---|
| Framework | Next.js com App Router (Turbopack) | 16.5.3 |
| UI | React / React DOM | 19.3.1 |
| Linguagem | TypeScript com strict mode | 5.9.3 |
| Estilização | Tailwind CSS | 4.3.3 |
| Componentes | shadcn/ui (CLI) | 4.24.1 |
| Primitivos do shadcn | `@base-ui/react` | 1.10.0 |
| Banco, autenticação e storage futuro | Supabase | Etapa 1 |
| Cliente Supabase para Next.js | `@supabase/ssr` | Etapa 1 |
| Ambiente local e testes de RLS | Supabase CLI | Etapa 1 |
| Estado global | Zustand | 5.1.1 |
| Formulários | React Hook Form / `@hookform/resolvers` | 7.94.0 / 7.0.27 |
| Validação | Zod | 4.6.7 |
| Ícones | Lucide React | 1.96.0 |
| Gráficos | Recharts | 3.11.3 |
| Testes unitários/componentes | Vitest / React Testing Library | 5.1.2 / 16.3.3 |
| Testes end-to-end | Playwright | 1.66.1 |
| Hospedagem da aplicação | Vercel | Etapa 1 |

Dependências auxiliares trazidas pelo shadcn/ui: `cn`, `class-variance-authority`, `tw-animate-css`, `next-themes`, `sonner` (toasts).

**Regras de versão**
- Usar versões estáveis e compatíveis entre si no momento da instalação.
- Antes de escrever código Next.js, consultar a documentação incluída no pacote instalado em `node_modules/next/dist/docs/`. Não confiar em APIs de memória. O pacote traz `node_modules/next/AGENTS.md` avisando de breaking changes nesta versão.
- `@types/node` foi fixado em `^24` (alinhado ao Node em uso), necessário para o peer do Vitest 5.

## 3. Arquitetura e estrutura de pastas

**Definido:** a estrutura completa está em `docs/PROPOSTA-TECNICA.md`, seção 3. A base da Etapa 0 já existe (`src/app`, `src/components/ui`, `src/components/shared`, `src/lib`). As pastas de domínio (`src/features/*`, `supabase/`) são criadas conforme cada etapa.

- Código por domínio em `src/features/<domínio>`. Uma feature não importa internals de outra.
- `src/components/ui/` recebe apenas código gerado pelo shadcn/ui.
- Acesso ao Supabase fica em `features/*/queries.ts` (leitura) e `features/*/actions.ts` (escrita), nunca em componentes.
- Motores de cronômetro e de unidades são funções puras, sem React.
- A aplicação nunca importa a chave `service_role`.

## 4. Nomenclatura e organização do código

**[PENDENTE]** Convenções de nomes de arquivos, componentes, funções, tipos e colunas do banco.

## 5. Convenções de TypeScript

- `strict` ativado no `tsconfig.json`.
- Não usar `test.skip`, `.only` ou testes vazios no código entregue.
- Demais regras (uso de `any`, tipos gerados do Supabase, tratamento de `null`): **[PENDENTE]**.

## 6. Componentes, serviços, hooks e estado

**Definido**
- Estado global com **Zustand**. Estado de sessão de treino e de cronômetros fica em stores Zustand, com persistência em `localStorage`.
- Formulários com **React Hook Form** e validação com **Zod**.
- Lógica de tempo (cronômetros, conversões, pace) fica em funções puras, testáveis sem interface.

**[PENDENTE]** Regras de composição de componentes e de organização de hooks.

## 7. Estilização e identidade visual

**Definido**
- Nome: **FORGE**.
- Estilo esportivo, premium e minimalista. Interface limpa, com boa legibilidade e navegação intuitiva.
- Tema escuro como padrão.
- Fundo preto e grafite. Verde-limão como cor principal de destaque. Laranja como cor secundária.
- Tailwind CSS v4, com tokens de cor definidos no CSS.

**Pendente**
- Valores hexadecimais da paleta
- Validação de contraste WCAG AA, especialmente de texto laranja sobre grafite e verde-limão sobre preto
- Tipografia
- Logotipo e ícones do PWA

## 8. Banco de dados e Supabase

**Definido**
- Supabase para banco de dados PostgreSQL e autenticação.
- Todas as tabelas de usuário têm RLS habilitada. Não existe tabela sem RLS.
- Dados de cada usuário são isolados por `user_id` e protegidos no banco, não apenas na interface.
- Migrations versionadas em `supabase/migrations/`.
- Ambiente local com Supabase CLI. Testes de RLS rodam contra esse ambiente.

**Modelo de dados:** proposta em `docs/PROPOSTA-TECNICA.md`, seção 4. Migrations em `supabase/migrations/` (nomes alinhados ao histórico do projeto): `20261224164826_init_profiles` e `20261224164919_harden_profiles_functions`. **Aplicadas no projeto hospedado** via conector Supabase; advisors de segurança sem avisos. Config em `supabase/config.jsonc` (confirmação de e-mail ON, senha mínima 8).

Etapa 2 (biblioteca de exercícios): migrations `20261224170000_exercises_library` e `20261224170001_seed_system_exercises` escritas em `supabase/migrations/`, mas **ainda não aplicadas** ao banco. Aplicar pelo conector (após liberar no auto mode) ou pelo SQL Editor do painel.

Aplicar novas mudanças de schema: pelo conector Supabase, ou `npx supabase link` + `npx supabase db push` (remoto). Testes de RLS com `npx supabase test db` (requer Docker).

**Pendente**
- Rodar os testes de RLS (requer Docker) — políticas já estão ativas no banco
- Ambiente remoto: hoje um projeto só; avaliar staging separado da produção
- Política de exclusão de conta (LGPD)

## 9. Autenticação, segurança e isolamento de dados

**Definido**
- Autenticação com Supabase Auth, usando `@supabase/ssr` para sessão entre servidor e navegador.
- Login e cadastro por e-mail e senha.
- Recuperação de senha.
- Estrutura preparada para múltiplos usuários.
- Isolamento garantido por RLS no banco.
- Chave `service_role` nunca aparece no código da aplicação.
- Segredos ficam em variáveis de ambiente, fora do repositório. Nomes e valores por ambiente (local, preview, produção) são gerenciados na Vercel e no Supabase.

**Decidido na Etapa 1:** confirmação de e-mail obrigatória; senha com mínimo de 8 caracteres (ambos em `supabase/config.jsonc`). Código em `src/features/auth` (schemas Zod, Server Actions, telas) e `src/lib/supabase` (clients, proxy) e `src/lib/auth/dal.ts`.

**Pendente**
- URLs de redirecionamento (recuperação de senha e confirmação) dependem do domínio final na Vercel; hoje usam `NEXT_PUBLIC_SITE_URL`
- Requisitos extras de senha (maiúsculas, símbolos), se desejado

## 10. Validação, tratamento de erros e testes

**Definido**
- Validação de entrada com Zod v4, tanto no formulário quanto nas ações do servidor.
- Testes unitários com Vitest.
- Testes de componentes com React Testing Library.
- Testes end-to-end com Playwright, em viewports mobile e desktop.
- Testes de RLS contra o Supabase local, a cada migration.
- Cada funcionalidade só é marcada como concluída quando seus testes passam.

**Pendente**
- Formato padronizado de erro
- Metas de cobertura

## 11. Regras dos módulos

**Padrões de medidas (definido)**
- Musculação: quilogramas (kg).
- Corrida: quilômetros (km).
- Ritmo: minutos por quilômetro (min/km), calculado e não armazenado.
- Tempo: minutos e segundos. Armazenado em segundos no banco.

**Musculação** — **[PENDENTE]**: regras de exercício, série e repetição, e grupos musculares. Modelo proposto em `docs/PROPOSTA-TECNICA.md`.

**Corrida (definido)**
- Primeira versão: registro manual de corridas e treinos intervalados.
- Não implementar GPS nesta versão.
- A estrutura deve permitir, no futuro, GPS, parciais e integração com serviços externos, sem alterar o núcleo do modelo.

**Cronômetros de descanso e treinos intervalados (definido)**
- A fonte da verdade é o horário de término (timestamp), não um contador em memória.
- Reconciliação do estado após recarregamento da página e ao retornar ao aplicativo.
- Alertas sonoros e vibração quando o dispositivo e o navegador suportarem.
- Não há garantia de notificações em segundo plano em dispositivos sem suporte.

**Biblioteca de exercícios (definido)**
- Exercícios separados em **padrão do sistema** e **personalizados** do usuário.
- Suporte a imagens demonstrativas.
- Armazenamento de imagens projetado para migrar futuramente para Supabase Storage.
- Não depender exclusivamente de URLs externas instáveis.

**Histórico** — **[PENDENTE]**: edição, exclusão e filtros.

**Estatísticas** — **[PENDENTE]**: métricas, períodos e local de cálculo.

## 12. Comandos

- Instalação: `npm install`
- Desenvolvimento: `npm run dev`
- Build de produção: `npm run build`
- Servir o build: `npm run start`
- Typecheck: `npm run typecheck`
- Testes unitários e de componentes: `npm test` (watch: `npm run test:watch`)
- Testes end-to-end: `npm run test:e2e` (requer `npx playwright install` uma vez)
- Lint: `npm run lint`
- Supabase local: `npx supabase start` / `npx supabase stop` (requer Docker)
- Aplicar migrations (remoto): `npx supabase db push` (após `npx supabase link`)
- Testes de RLS: `npx supabase test db` (requer Supabase local)

## 13. Roadmap

Detalhado em `docs/PROPOSTA-TECNICA.md`, seção 9.

0. Fundação — **concluída (2026-12-24)**
1. Supabase e autenticação — conectado e verificado (commit `99369d7`); falta validação de RLS com Docker
2. Biblioteca de exercícios — aplicada e verificada (commit `c6d42d4`)
3. Fichas de treino — aplicada e verificada (commit `5daac3f`)
4. Musculação e motor de cronômetros — aplicada e verificada
5. Corrida manual — aplicada e verificada
6. Treinos intervalados — aplicada e verificada
7. Histórico — código pronto e verificado (sem migration)
8. Estatísticas — código pronto e verificado (sem migration)
9. Acabamento — **parcial (aplicado)**: configurações + exclusão de conta (LGPD) prontos e verificados; faltam deploy na Vercel, logo/ícones definitivos e Storage de imagens
5. Corrida manual
6. Treinos intervalados
7. Histórico
8. Estatísticas
9. Acabamento PWA, produção na Vercel e revisão de acessibilidade

## 14. Decisões e pendências

**Decisões aprovadas**
- Next.js com App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui
- Supabase para banco, autenticação e, futuramente, storage de imagens
- `@supabase/ssr`, Supabase CLI, Zustand, React Hook Form com Zod, React Testing Library
- Zod v4, Vitest, Playwright, Lucide React, Recharts
- Vercel para a aplicação
- Demais dependências em versões estáveis e compatíveis na instalação
- Aplicação web responsiva, mobile-first, PWA preparada, interface em pt-BR, tema escuro padrão
- Isolamento de dados por RLS, com chave `service_role` fora da aplicação
- Medidas: kg, km, min/km, minutos e segundos
- Identidade visual: fundo preto e grafite, verde-limão principal, laranja secundário
- Corrida: registro manual e treinos intervalados; sem GPS nesta versão; estrutura preparada para expansão
- Cronômetros baseados em timestamps, com reconciliação e alertas quando suportados
- Biblioteca de exercícios com padrão e personalizados, com imagens e armazenamento preparado para Supabase Storage
- Modelo de dados como base, sujeito à revisão de integridade, índices e RLS antes das migrations
- Documentação em português

**Decisões pendentes**
1. Confirmação da estrutura de pastas e do modelo de dados revisado
2. Docker Desktop, necessário para o Supabase CLI local no Windows
3. Projeto Supabase único ou staging separado da produção
4. Domínio e nome do projeto na Vercel
5. Política de senha e confirmação de e-mail
6. Exclusão de conta (LGPD): incluir na Etapa 1 ou depois
7. Fonte dos exercícios padrão (lista, nomes em pt-BR, grupos musculares) e licença das imagens
8. Formato e limite de tamanho das imagens
9. Arquivamento de exercícios já usados no histórico, em vez de exclusão
10. Parciais e GPS: apenas colunas de origem e identificação externa, ou tabelas reservadas agora
11. Registro de parciais em treinos intervalados: só total na primeira versão, ou por segmento
12. Arquivo de som para alertas e tratamento de áudio no iOS
13. Paleta, tipografia e contraste
14. Fuso horário (`America/Sao_Paulo`) e RPE (fora da primeira versão)
15. Lint: ESLint do Next.js e se Prettier entra na stack
16. Momento de migrar as imagens para Supabase Storage

**Notas técnicas da Etapa 0**
- Esta versão do shadcn/ui (estilo `base-nova`) usa `@base-ui/react` como primitivo, não Radix. Mantém a mesma API de componentes da stack aprovada; é só a dependência interna que muda.
- Tema escuro é fixado pela classe `dark` no `<html>` (`layout.tsx`). O pacote `next-themes` está disponível para um futuro alternador de tema.
- Paleta em `src/app/globals.css`: verde-limão como `--primary` e laranja como `--brand-accent` (classes `text-brand-accent`, `bg-brand-accent`). Valores oklch provisórios — **contraste WCAG AA ainda não validado** (pendência 13).
- Ícones do PWA em `public/` são placeholders gerados (grafite + verde-limão), a trocar pelo logotipo.
- Lint: ESLint do Next.js (flat config). Prettier não foi adicionado.

**Funcionalidades:** nenhuma implementada.
