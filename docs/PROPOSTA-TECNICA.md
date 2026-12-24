# Proposta técnica — FORGE (revisão 2)

**Status:** revisada com as decisões aprovadas. **Ainda não implementada.** A Etapa 0 só começa após aprovação explícita. Nenhuma migration foi criada e nenhuma dependência foi instalada.

As decisões aprovadas estão em `CLAUDE.md`. Este documento detalha como elas se aplicam e lista o que ainda precisa de confirmação (seção 10).

---

## 1. Decisões incorporadas

| Tema | Decisão |
|---|---|
| Bibliotecas | `@supabase/ssr`, Zustand, React Hook Form com Zod, React Testing Library e Supabase CLI aprovados |
| Versões | Tailwind CSS v4 e Zod v4. Demais dependências estáveis e compatíveis no momento da instalação |
| Hospedagem | Vercel para a aplicação; Supabase para banco e autenticação |
| Corrida | Registro manual e treinos intervalados. Sem GPS nesta versão. Estrutura preparada para GPS, parciais e integrações |
| Imagens | Biblioteca com imagens demonstrativas. Padrão do sistema separado dos personalizados. Armazenamento preparado para Supabase Storage. Sem depender só de URLs externas |
| Cronômetros | Timestamps como fonte da verdade. Reconciliação ao recarregar e ao retornar. Som e vibração quando suportados. Sem garantia de notificação em segundo plano |
| Modelo de dados | Proposta mantida como base, com revisão de chaves estrangeiras, integridade, índices e RLS |
| Expansão comercial | Dados sempre ligados a `user_id`. Sem limites fixos no modelo. Sem constraints globais em dados do usuário |

---

## 2. Incompatibilidades e pontos de atenção

| # | Ponto | Tratamento |
|---|---|---|
| 1 | Tailwind v4 com shadcn/ui | O shadcn/ui configura o Tailwind v4 pelo CSS (`@theme`), sem `tailwind.config.js`. Confirmar a versão do shadcn/ui na instalação. |
| 2 | Zod v4 com React Hook Form | Exige `@hookform/resolvers` em versão compatível com Zod v4. Verificar na instalação e registrar. |
| 3 | Zod v4 com componentes do shadcn/ui | O componente `Form` do shadcn/ui depende do tipo de schema. Verificar que os tipos funcionam antes de escrever formulários. |
| 4 | Zustand com Next.js | Stores de cronômetro e de sessão são lidas no cliente. Para evitar divergência de hidratação, a persistência em `localStorage` só é carregada depois da montagem (`skipHydration` e reidratação manual). |
| 5 | Supabase CLI no Windows | O ambiente local depende de Docker Desktop. Ver decisão pendente 2. |
| 6 | RLS e chaves estrangeiras | Chaves estrangeiras **ignoram RLS** na verificação. Por isso, a regra "o exercício referenciado deve ser visível ao usuário" precisa de trigger, não só de FK (seção 4.5). |
| 7 | Next.js e middleware | A forma de declarar o middleware de sessão muda entre versões do Next.js. Seguir a documentação instalada. |
| 8 | Tailwind e cores de destaque | Verde-limão e laranja sobre preto e grafite precisam de validação WCAG AA antes de fixar a paleta. |
| 9 | Alertas em dispositivos móveis | O áudio no iOS só toca após um toque do usuário. A vibração não existe no iOS. Ambos são tratados como melhoria progressiva. |
| 10 | Vercel e domínio | Os redirecionamentos de autenticação dependem do domínio final. Definir antes da Etapa 1. |

---

## 3. Estrutura definitiva de pastas

```
forge/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/                       # login, cadastro, recuperar-senha, redefinir-senha
│  │  ├─ (app)/                        # rotas protegidas, com navegação
│  │  │  ├─ page.tsx                   # início
│  │  │  ├─ exercicios/                # biblioteca (padrão e personalizados)
│  │  │  ├─ fichas/                    # fichas de treino
│  │  │  ├─ musculacao/                # sessões e séries
│  │  │  ├─ corrida/                   # corridas e treinos intervalados
│  │  │  ├─ historico/
│  │  │  ├─ estatisticas/
│  │  │  └─ configuracoes/
│  │  ├─ layout.tsx                    # tema escuro, pt-BR, metadados PWA
│  │  ├─ manifest.ts
│  │  └─ globals.css                   # tokens do Tailwind v4
│  ├─ components/
│  │  ├─ ui/                           # gerado pelo shadcn/ui (não editar à mão)
│  │  └─ shared/                       # componentes reutilizáveis do FORGE
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ exercises/                    # biblioteca, imagens, arquivamento
│  │  ├─ plans/                        # fichas de treino
│  │  ├─ strength/                     # sessões, séries, descanso
│  │  ├─ running/                      # corridas manuais e intervalados
│  │  ├─ timers/                       # motor puro de cronômetros e store Zustand
│  │  ├─ history/
│  │  └─ stats/
│  ├─ lib/
│  │  ├─ supabase/                     # client.ts (navegador), server.ts, proxy de sessão
│  │  ├─ media/                        # resolve a URL de imagem conforme o provedor de armazenamento
│  │  ├─ units/                        # kg, km, min/km, mm:ss (funções puras)
│  │  ├─ persistence/                  # leitura e escrita versionada no localStorage
│  │  └─ utils.ts
│  ├─ hooks/
│  └─ types/                           # tipos gerados do Supabase
├─ supabase/
│  ├─ migrations/                      # um arquivo por etapa do modelo
│  ├─ seed/
│  │  ├─ exercises.sql                 # exercícios padrão
│  │  └─ images/                       # imagens demonstrativas dos exercícios padrão
│  ├─ tests/                           # testes de RLS e de integridade
│  └─ config.toml
├─ e2e/                                # Playwright
├─ public/                             # ícones PWA e assets de imagens padrão
├─ docs/
│  └─ PROPOSTA-TECNICA.md
└─ CLAUDE.md
```

**Regras**
- Uma feature não importa internals de outra. Compartilhamento passa por `lib/` ou `components/shared/`.
- Acesso ao banco: leitura em `features/*/queries.ts`, escrita em `features/*/actions.ts`, sempre com validação Zod.
- `lib/media` é o único lugar que sabe de onde uma imagem vem. Trocar `public` por Supabase Storage muda só esse módulo e os dados.
- A pasta `supabase/seed/images/` só existe enquanto as imagens padrão forem armazenadas localmente. Ver seção 6.

---

## 4. Modelo de dados revisado

### 4.1 Princípios
- Toda tabela de dados de usuário tem `user_id` (ou `id` ligado ao usuário em `profiles`) e RLS habilitada.
- Tabelas filhas copiam `user_id` do pai. Assim a política fica simples, e chaves compostas impedem vínculo entre usuários diferentes.
- Chaves primárias: `uuid` com `gen_random_uuid()`.
- Datas: `timestamptz`, em UTC. Carimbos `created_at` e `updated_at` em todas as tabelas editáveis.
- Medidas: `weight_kg numeric(6,2)`, `distance_km numeric(7,3)`, durações em `integer` de segundos.
- Nada de constraint global em dados de usuário, para não bloquear expansão comercial.

### 4.2 Tabelas

**`profiles`**
- `id uuid` PK, FK para `auth.users(id)` com `on delete cascade`
- `display_name text`, `created_at`, `updated_at`
- Criada por trigger após o cadastro (`handle_new_user`, `security definer`, `search_path` fixo).

**`exercises`**
- `id uuid` PK
- `origin text not null` com check em (`'system'`, `'user'`)
- `owner_id uuid` nulo, FK para `profiles(id)` com `on delete cascade`
- check: `(origin = 'system' and owner_id is null) or (origin = 'user' and owner_id is not null)`
- `name text not null`, check de tamanho mínimo
- `muscle_group text not null`, `equipment text`, `description text`
- `archived_at timestamptz` nulo. Exercício usado no histórico é arquivado, não apagado (decisão pendente 9).
- Unicidade: `unique (lower(name)) where origin = 'system'` e `unique (owner_id, lower(name)) where origin = 'user'`.

**`exercise_images`**
- `id uuid` PK, `exercise_id` FK com `on delete cascade`
- `position int not null default 0`, unique (`exercise_id`, `position`)
- `storage_provider text not null` com check em (`'public_asset'`, `'supabase_storage'`, `'external_url'`)
- `public_asset_path text`, `storage_bucket text`, `storage_path text`, `external_url text`. Cada provedor exige apenas os campos dele, por check.
- `alt_text text not null`
- `created_at`
- Regra: `public_asset` só para exercícios de `origin = 'system'`.

**`workout_plans`** (fichas)
- `id`, `user_id` FK para `profiles` com `on delete cascade`
- `name text not null`, `notes text`, `is_active boolean not null default true`, `created_at`, `updated_at`
- Unique (`user_id`, `id`), necessário como alvo de FK composta.

**`workout_plan_exercises`**
- `id`, `user_id`, `plan_id`, `exercise_id`, `position int not null`
- `target_sets int` > 0, `target_reps_min int` >= 0, `target_reps_max int` >= `target_reps_min`, `rest_seconds int` >= 0
- FK composta (`user_id`, `plan_id`) para `workout_plans (user_id, id)` com `on delete cascade`
- FK `exercise_id` para `exercises (id)` com `on delete restrict`
- Unique (`plan_id`, `position`)

**`strength_sessions`** (sessões de musculação)
- `id`, `user_id`, `plan_id` nulo, `started_at timestamptz not null`, `finished_at timestamptz` nulo, `notes`, `created_at`, `updated_at`
- Check: `finished_at is null or finished_at >= started_at`
- FK composta (`user_id`, `plan_id`) para `workout_plans (user_id, id)` com `on delete set null (plan_id)`. A lista de colunas é obrigatória: sem ela, o `user_id` também seria zerado e a constraint `not null` falharia.
- Unique (`user_id`) `where finished_at is null`: impede duas sessões ativas ao mesmo tempo para o mesmo usuário.
- Unique (`user_id`, `id`).

**`session_exercises`**
- `id`, `user_id`, `session_id`, `exercise_id`, `position int not null`
- FK composta (`user_id`, `session_id`) para `strength_sessions (user_id, id)` com `on delete cascade`
- FK `exercise_id` com `on delete restrict`
- Unique (`session_id`, `position`), Unique (`user_id`, `id`)

**`sets`** (séries)
- `id`, `user_id`, `session_exercise_id`, `set_number int not null` > 0
- `weight_kg numeric(6,2)` nulo (peso corporal), check >= 0
- `reps int not null` >= 0
- `completed_at timestamptz not null`
- `rest_seconds_taken int` nulo, check >= 0. Preenchido com o descanso real até a série seguinte.
- FK composta (`user_id`, `session_exercise_id`) para `session_exercises (user_id, id)` com `on delete cascade`
- Unique (`session_exercise_id`, `set_number`)

**`running_workouts`** (modelos de intervalado)
- `id`, `user_id`, `name not null`, `notes`, `created_at`, `updated_at`
- Unique (`user_id`, `id`)

**`running_workout_segments`**
- `id`, `user_id`, `running_workout_id`, `position int not null`
- `kind text not null` com check em (`'aquecimento'`, `'trabalho'`, `'recuperacao'`, `'desaquecimento'`)
- `duration_seconds int` nulo, > 0. `distance_km numeric(7,3)` nulo, > 0.
- `target_pace_seconds_per_km int` nulo, > 0
- Check: exatamente um entre `duration_seconds` e `distance_km` preenchido.
- FK composta (`user_id`, `running_workout_id`) com `on delete cascade`
- Unique (`running_workout_id`, `position`)

**`running_activities`** (corridas)
- `id`, `user_id`, `running_workout_id` nulo, `started_at timestamptz not null`
- `distance_km numeric(7,3) not null` > 0, `duration_seconds int not null` > 0
- `source text not null default 'manual'` com check em (`'manual'`, `'interval'`). Novos valores entram por migration, quando o recurso existir.
- `external_provider text`, `external_id text`. Reservados para integrações futuras. Unique (`user_id`, `external_provider`, `external_id`), que aceita múltiplos nulos.
- `notes`, `created_at`, `updated_at`
- FK composta (`user_id`, `running_workout_id`) com `on delete set null (running_workout_id)`
- Check: `source = 'interval'` exige `running_workout_id` preenchido.

### 4.3 Índices

| Tabela | Índice | Motivo |
|---|---|---|
| `workout_plans` | (`user_id`, `created_at` desc) | Listagem de fichas |
| `workout_plan_exercises` | (`plan_id`), (`exercise_id`) | FK e consultas por exercício |
| `strength_sessions` | (`user_id`, `started_at` desc) | Histórico |
| `session_exercises` | (`session_id`), (`exercise_id`, `user_id`) | FK e estatísticas por exercício |
| `sets` | (`session_exercise_id`), (`user_id`, `completed_at`) | Séries e estatísticas por período |
| `running_activities` | (`user_id`, `started_at` desc) | Histórico de corridas |
| `running_workout_segments` | (`running_workout_id`) | FK |
| `exercises` | (`owner_id`) parcial onde `origin = 'user'` | Exercícios personalizados de cada usuário |
| `exercise_images` | (`exercise_id`) | FK |

Índices de FK são obrigatórios: sem eles, deletes em cascata fazem varredura completa.

### 4.4 Políticas RLS

- RLS habilitada em **todas** as tabelas, sem exceção.
- Políticas por comando (`select`, `insert`, `update`, `delete`), para o papel `authenticated`. Não há política para `anon`.
- Expressão padrão: `user_id = (select auth.uid())`. O `select` em volta de `auth.uid()` permite cache do plano.
- **`exercises`**
  - `select`: `origin = 'system' or owner_id = (select auth.uid())`
  - `insert`, `update`, `delete`: somente `origin = 'user' and owner_id = (select auth.uid())`. Exercícios do sistema não são editáveis pelo cliente.
- **`exercise_images`**: `select` segue a visibilidade do exercício pai, porque a subconsulta respeita a RLS de `exercises`. `insert`, `update` e `delete` só para exercício personalizado do próprio usuário.
- Exercícios padrão e imagens padrão são inseridos por migration ou seed, com papel administrativo, nunca pela aplicação.

### 4.5 Triggers

- `set_updated_at`: em todas as tabelas com `updated_at`.
- `handle_new_user`: após inserção em `auth.users`, cria o `profiles`.
- `check_exercise_visibility`: em `workout_plan_exercises` e `session_exercises`. Verifica que o exercício é do sistema ou pertence ao mesmo `user_id`. Necessário porque a FK ignora RLS.
- `exercise_images`: trigger verifica que `public_asset` só aponta para exercício `system`.

### 4.6 Armazenamento de imagens

- Três provedores, escolhidos por linha:
  - `public_asset`: arquivo versionado em `public/`. Usado para o padrão do sistema na primeira versão.
  - `supabase_storage`: bucket e caminho no Supabase Storage. Usado no futuro para padrão e personalizados.
  - `external_url`: URL externa. Permitida, mas nunca como única fonte de uma imagem padrão.
- `lib/media` converte a linha em URL. Migrar para o Storage é: copiar o arquivo, inserir a nova linha com `supabase_storage`, e trocar a referência. Nenhuma tela muda.
- Armazenamento de usuário (exercícios personalizados) será ativado só quando o recurso de upload for implementado. Política de bucket ficará para aquela etapa, com caminho `{user_id}/...`.

### 4.7 Corrida: estrutura para expansão

- Hoje: `running_activities` com `source` e campos externos reservados.
- Futuro, sem alterar o núcleo:
  - Parciais: nova tabela `running_activity_splits` ligada a `running_activities`.
  - GPS: nova tabela de pontos, ligada a `running_activities`.
  - Integrações: uso de `external_provider` e `external_id`.
- Nada disso é criado agora. A decisão pendente 10 define se as tabelas entram já reservadas.

### 4.8 Ordem das migrations (após aprovação)

1. `profiles` e trigger `handle_new_user`
2. `exercises`, `exercise_images` e seed dos exercícios padrão
3. `workout_plans` e `workout_plan_exercises`
4. `strength_sessions`, `session_exercises` e `sets`
5. `running_workouts`, `running_workout_segments` e `running_activities`

Cada migration vem com os testes de RLS e integridade correspondentes, escritos antes da migration.

### 4.9 Expansão comercial

- Planos de assinatura, limites por plano e cobrança entram como tabelas próprias ligadas a `profiles`. Não alteram as tabelas de treino.
- Exclusão de conta precisa remover todos os dados do usuário (decisão pendente 6). A cascata a partir de `profiles` e `auth.users` cobre o modelo.

---

## 5. Cronômetros

### 5.1 Motor
- Funções puras em `features/timers/engine.ts`, com `now` como parâmetro.
- Estados: `idle`, `running`, `paused`, `finished`.
- Iniciar: `endsAt = now + duração`. Pausar: guarda `remainingMs`. Retomar: `endsAt = now + remainingMs`.
- Exibição: `remaining = max(0, endsAt - Date.now())`, atualizado a cada 250 ms apenas para a tela.

### 5.2 Store e persistência (Zustand)
- `features/timers/store.ts` guarda o estado dos cronômetros e a sessão ativa.
- Persistência em `localStorage` com chave versionada (`forge:timers:v1`), via módulo `lib/persistence`.
- Reidratação após a montagem do componente, para evitar divergência de hidratação no Next.js.

### 5.3 Reconciliação
- Executada ao montar o app, em `visibilitychange`, `pageshow` e `focus`.
- Se `now >= endsAt`, o cronômetro é marcado como concluído com o horário real do término.
- Em treino intervalado, a reconciliação avança **todos** os segmentos vencidos, gravando o término previsto de cada um.

### 5.4 Descanso entre séries
- Início: `completed_at` da série + `rest_seconds` do plano.
- Descanso real gravado na série seguinte: `rest_seconds_taken`.
- Ações: pular, somar 15 s, encerrar. Cada ação atualiza o estado persistido.

### 5.5 Treinos intervalados
- Segmentos vêm de `running_workout_segments`. Repetições são expandidas na edição do treino.
- Segmentos por tempo usam o motor. Segmentos por distância são concluídos manualmente, com a distância informada.
- Ao final, o total de tempo e de distância vira uma linha em `running_activities` com `source = 'interval'`.
- Parciais por segmento não são gravados na primeira versão (decisão pendente 11).

### 5.6 Alertas
- Som via Web Audio, com desbloqueio após o primeiro toque do usuário.
- Vibração via `navigator.vibrate`, somente quando a função existir (não existe no iOS).
- Notificações: não garantidas em segundo plano. Quando a API estiver disponível e permitida, podem ser usadas como melhoria, sem depender delas.
- Wake Lock: opcional, para manter a tela ligada durante treino intervalado.

### 5.7 Testes
- Relógio controlado em todos os testes de tempo. Nenhum teste aguarda tempo real.
- Casos: iniciar, pausar, retomar, concluir, pular, reconciliar após longa ausência, avançar vários segmentos de uma vez, persistência e recarregamento.
- E2E com `page.clock` do Playwright.

---

## 6. Biblioteca de exercícios

- Padrão do sistema: `origin = 'system'`, criado por seed, editável só por migration ou administração.
- Personalizados: `origin = 'user'`, criados e editados pelo próprio usuário, invisíveis aos demais.
- Imagens: uma ou mais por exercício, com ordem e texto alternativo obrigatório.
- A aplicação lê imagens sempre por `lib/media`.
- Fonte das imagens padrão e licença: decisão pendente 7.

---

## 7. Estratégia de testes

| Nível | Ferramenta | Cobertura | Quando |
|---|---|---|---|
| Unitário | Vitest | `lib/units`, schemas Zod, motor de timers, persistência versionada, cálculos de estatísticas | A cada alteração |
| Componentes | Vitest + React Testing Library | Formulários, estados vazios, validação na tela, cronômetros visíveis | A cada alteração |
| Banco, RLS e integridade | Supabase CLI local + Vitest | Isolamento entre usuários, anônimo sem acesso, exercícios do sistema somente leitura, `public_asset` só em `system`, FKs compostas, sessão ativa única, checks de medidas | A cada migration |
| End-to-end | Playwright | Fluxos completos em mobile e desktop, com `page.clock` para cronômetros | Ao final de cada etapa |

**Fluxos E2E**
1. Cadastro, confirmação (se houver) e login
2. Recuperação de senha
3. Biblioteca: exercício personalizado, imagem padrão visível
4. Ficha de treino
5. Sessão de musculação com descanso entre séries
6. Corrida manual com pace calculado
7. Treino intervalado com relógio controlado
8. Histórico: editar e excluir com confirmação
9. Estatísticas após registros
10. Manifest PWA válido

**Regras**
- Teste de RLS escrito antes da migration.
- Nenhum `test.skip`, `.only` ou teste vazio.
- Metas de cobertura: pendente (decisão 14 e definição posterior). Proposta: cobertura alta em `lib/` e `features/timers/`.

---

## 8. Stack confirmada e o que ela exige

- **Vercel:** configurar variáveis de ambiente por ambiente (preview e produção), com as chaves públicas do Supabase. A chave `service_role` não entra na Vercel para a aplicação.
- **Supabase CLI:** `supabase init` e `supabase start` no repositório, dependendo de Docker Desktop.
- **Tailwind v4:** tokens de cor no CSS, `@theme`.
- **Next.js:** a versão estável é fixada na instalação. A documentação instalada em `node_modules/next/dist/docs/` é a referência de API.

---

## 9. Roadmap atualizado

Nenhuma etapa iniciada. **A Etapa 0 aguarda sua aprovação.**

| Etapa | Conteúdo | Critério de conclusão |
|---|---|---|
| **0. Fundação** | Next.js com App Router, TypeScript strict, Tailwind v4, shadcn/ui, Zustand, React Hook Form, Zod v4, Vitest, React Testing Library, Playwright. Tema escuro, layout mobile-first, manifest PWA, pt-BR. Primeiro deploy de preview na Vercel | Build, lint e testes (unitário, componente e e2e de fumaça) passando; preview publicado; versões registradas no CLAUDE.md |
| **1. Supabase e autenticação** | Supabase CLI local, projeto remoto, `@supabase/ssr`, `profiles` e trigger, login, cadastro, recuperação de senha, proteção de rotas | Testes de RLS de `profiles` passando; E2E 1 e 2 passando |
| **2. Biblioteca de exercícios** | Tabelas `exercises` e `exercise_images`, seed padrão, exercícios personalizados, imagens via `lib/media` | Testes de RLS e integridade; E2E 3 passando |
| **3. Fichas** | `workout_plans` e `workout_plan_exercises` | Testes de integridade; ficha criada e editada |
| **4. Musculação e cronômetros** | Sessão, séries, motor de timers, store Zustand, descanso entre séries, reconciliação | Testes do motor; E2E 5 passando |
| **5. Corrida manual** | `running_activities` com `source = 'manual'`, cálculo de pace | Testes de `lib/units`; E2E 6 passando |
| **6. Treinos intervalados** | `running_workouts`, segmentos, execução com timers, gravação em `running_activities` | Testes do motor de intervalado; E2E 7 passando |
| **7. Histórico** | Listagem, filtros, edição e exclusão com confirmação | E2E 8 passando |
| **8. Estatísticas** | Métricas e gráficos com Recharts | E2E 9 passando |
| **9. Acabamento** | Ícones PWA, revisão de contraste e acessibilidade, produção na Vercel, LGPD (se aprovado), Storage de imagens (se decidido) | E2E 10 passando; checklist de contraste concluído |

**Dependências:** Etapa 1 depende do domínio (decisão 4). Etapa 2 depende da fonte das imagens (decisão 7). Etapas 4 e 6 dependem do motor de timers.

---

## 10. Decisões pendentes

| # | Decisão | Recomendação |
|---|---|---|
| 1 | Confirmar estrutura de pastas e modelo revisado | Aprovar como está |
| 2 | Docker Desktop instalado para o Supabase CLI local | Instalar antes da Etapa 1 |
| 3 | Projeto Supabase único ou staging separado | Separar staging da produção antes de dados reais |
| 4 | Domínio e nome do projeto na Vercel | Definir antes da Etapa 1 |
| 5 | Política de senha e confirmação de e-mail | Senha mínima de 8 caracteres e confirmação de e-mail ativada |
| 6 | Exclusão de conta (LGPD) | Incluir na Etapa 9, com testes de cascata |
| 7 | Fonte dos exercícios padrão e licença das imagens | Usar imagens com licença livre ou própria, com registro da origem |
| 8 | Formato e limite de tamanho das imagens | WebP, até 200 KB por imagem, até 3 por exercício |
| 9 | Arquivar exercícios já usados no histórico, em vez de excluir | Arquivar |
| 10 | Parciais e GPS: colunas reservadas ou tabelas reservadas | Só colunas agora; tabelas quando o recurso for planejado |
| 11 | Parciais de treino intervalado | Só total na primeira versão |
| 12 | Arquivo de som dos alertas e comportamento no iOS | Som curto próprio, com desbloqueio no primeiro toque |
| 13 | Paleta, tipografia e contraste | Validar WCAG AA antes de fixar |
| 14 | Metas de cobertura de testes | Definir na Etapa 0 |
| 15 | Lint e formatação | ESLint do Next.js. Prettier fora da stack, a menos que você aprove |
| 16 | Fuso horário `America/Sao_Paulo` e RPE | Confirmar fuso. RPE fora da primeira versão |
| 17 | Momento de migrar imagens para Supabase Storage | Etapa 9, ou depois, se o volume justificar |
