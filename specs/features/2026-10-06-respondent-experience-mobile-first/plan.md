# Plan — Experiência do Respondente (Mobile-First) & Ambientes de Dev

## Grupo 1 — Ambiente de Desenvolvimento Supabase
1. **Provisionamento do Projeto no Supabase Cloud:**
   - Criar e configurar o projeto de desenvolvimento no Supabase.
   - Obter credenciais de API (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) e configurar no `.env`.
2. **Execução do Schema Relacional:**
   - Executar a migration `supabase/migrations/20261006000000_initial_schema.sql` via Supabase SQL Editor ou CLI.
   - Validar a integridade das 6 tabelas criadas (`researches`, `campaigns`, `sessions`, `messages`, `session_goals`, `leads`).
3. **Script de Seed (`npm run db:seed`):**
   - Criar script `scripts/seed-supabase.ts` para popular a pesquisa inicial `research-problem-validation-v1` e a campanha `demo-test`.
   - Adicionar comando no `package.json` e testar inserção/consulta com sucesso.

## Grupo 2 — Ambiente de Desenvolvimento Langfuse
1. **Provisionamento do Projeto no Langfuse Cloud:**
   - Criar conta e projeto de desenvolvimento no Langfuse Cloud (`cloud.langfuse.com`).
   - Gerar par de chaves de API (`LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL`) e configurar no `.env`.
2. **Validação de Tracing de Teste:**
   - Criar script de verificação `scripts/test-langfuse-connection.ts` (ou comando `npm run telemetry:check`).
   - Emitir um trace de teste contendo metadados de sessão e verificar a aparição no painel do Langfuse Cloud.

## Grupo 3 — Roteamento, Home Institucional e Inicialização da Sessão
1. **Configuração do Next.js UI & Tailwind:**
   - Configurar `tailwind.config.js`, `postcss.config.js` e `globals.css` no projeto.
   - Configurar `src/app/layout.tsx` com metatags mobile-friendly (viewport, safe areas).
2. **Home Institucional Básica (`src/app/page.tsx`):**
   - Criar página inicial limpa e acolhedora sobre o Experiê na rota `/`.
   - Interceptar query parameter `?c=[hash]` e redirecionar para `/c/[hash]`.
3. **Resolução de Campanha:**
   - Criar página dinâmica `src/app/c/[hash]/page.tsx` para carregar dados da campanha via `SupabaseConfigRepository`.
   - Criar rota de API `/api/sessions` para inicializar a sessão no Supabase e retornar `session_id`.

## Grupo 4 — Componentes de Interface Mobile-First
1. **Tela de Onboarding (`OnboardingScreen.tsx`):**
   - Apresentação visual acolhedora da marca Experiê.
   - Mensagem de contexto suave sobre a pesquisa (estimativa de 3 min, sem respostas certas/erradas).
   - Botão de ação que inicia a conversa; transição direta caso `show_onboarding: false`.
2. **Tela de Entrevista Já Realizada (`AlreadyCompletedScreen.tsx`):**
   - Componente exibido quando o navegador já possui registro de conclusão para aquela campanha (`localStorage` ou cookie).
   - Evita duplicidade de dados sem frustrar o respondente.
3. **Interface do Chat (`ChatContainer.tsx`, `ChatMessage.tsx`, `ChatInput.tsx`):**
   - Header minimalista com status da conversa e branding discreto.
   - Área de mensagens com balões estilizados, suporte a markdown leve e auto-scroll suave.
   - Indicador de digitação (*typing indicator*) animado.
   - Input de texto fixo na parte inferior com tratamento para teclado virtual mobile.

## Grupo 5 — Streaming, Conexão e Prevenção de Duplicação
1. **Streaming em Tempo Real na API `/api/chat`:**
   - Integrar `streamText` da Vercel AI SDK (`ai` + `@ai-sdk/google`) com modelo Gemini.
   - Orquestrar histórico de mensagens do Supabase e injeção de pacing (`turn_number` / `max_turns`).
   - Executar tool call `conclude_interview` quando as metas forem satisfeitas ou hard limit for atingido.
   - Integrar tracing no Langfuse por mensagem com persistência de `trace_id` no Supabase.
2. **Card de Encerramento, Captura de Leads e Trava Local:**
   - Criar componente `InterviewCompletedCard.tsx` exibido ao finalizar a conversa.
   - Criar endpoint `/api/leads` validado com Zod para gravar dados na tabela `leads`.
   - Salvar marcador de conclusão no client (`localStorage` / cookie) e atualizar status da sessão para `completed`.

## Grupo 6 — Verificação e Evidências
1. Executar bateria de testes automatizados (`npm test` com Vitest).
2. Realizar checagem de tipos estáticos (`npm run build` ou `npx tsc --noEmit`).
3. Validar jornada completa no navegador em modo responsivo mobile (iPhone / Pixel).
4. Verificar registros no Supabase Dashboard (tabelas `sessions`, `messages`, `leads`) e traces no Langfuse Cloud.
