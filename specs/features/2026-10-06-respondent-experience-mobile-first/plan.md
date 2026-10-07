# Plan — Experiência do Respondente (Mobile-First) & Ambientes de Dev

## Grupo 1 — Ambientes de Desenvolvimento (Supabase & Langfuse)
1. **Configuração e Conexão com Supabase Dev:**
   - Apoiar o usuário no provisionamento do projeto no Supabase Cloud.
   - Fornecer e testar a aplicação da migration `supabase/migrations/20261006000000_initial_schema.sql`.
   - Desenvolver o script de seed `scripts/seed-supabase.ts` e adicionar script `npm run db:seed` no `package.json`.
   - Configurar variáveis no `.env` e validar consultas de teste ao banco de dados.
2. **Configuração e Conexão com Langfuse Dev:**
   - Apoiar o usuário na criação do projeto no Langfuse Cloud e na obtenção de credenciais (`LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL`).
   - Validar envio de trace de teste para a nuvem do Langfuse.

## Grupo 2 — Roteamento, Home Institucional e Inicialização da Sessão
1. **Configuração do Next.js UI & Tailwind:**
   - Configurar `tailwind.config.js`, `postcss.config.js` e `globals.css` no projeto.
   - Configurar `src/app/layout.tsx` com metatags mobile-friendly (viewport, safe areas).
2. **Home Institucional Básica (`src/app/page.tsx`):**
   - Criar página inicial limpa e acolhedora sobre o Experiê na rota `/`.
   - Interceptar query parameter `?c=[hash]` e redirecionar para `/c/[hash]`.
3. **Resolução de Campanha:**
   - Criar página dinâmica `src/app/c/[hash]/page.tsx` para carregar dados da campanha via `SupabaseConfigRepository`.
   - Criar rota de API `/api/sessions` para inicializar a sessão no Supabase e retornar `session_id`.

## Grupo 3 — Componentes de Interface Mobile-First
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

## Grupo 4 — Streaming, Conexão e Prevenção de Duplicação
1. **Streaming em Tempo Real na API `/api/chat`:**
   - Integrar `streamText` da Vercel AI SDK (`ai` + `@ai-sdk/google`) com modelo Gemini.
   - Orquestrar histórico de mensagens do Supabase e injeção de pacing (`turn_number` / `max_turns`).
   - Executar tool call `conclude_interview` quando as metas forem satisfeitas ou hard limit for atingido.
   - Integrar tracing no Langfuse por mensagem com persistência de `trace_id` no Supabase.
2. **Card de Encerramento, Captura de Leads e Trava Local:**
   - Criar componente `InterviewCompletedCard.tsx` exibido ao finalizar a conversa.
   - Criar endpoint `/api/leads` validado com Zod para gravar dados na tabela `leads`.
   - Salvar marcador de conclusão no client (`localStorage` / cookie) e atualizar status da sessão para `completed`.

## Grupo 5 — Verificação e Evidências
1. Executar bateria de testes automatizados (`npm test` com Vitest).
2. Realizar checagem de tipos estáticos (`npm run build` ou `npx tsc --noEmit`).
3. Validar jornada completa no navegador em modo responsivo mobile (iPhone / Pixel).
4. Verificar registros no Supabase Dashboard (tabelas `sessions`, `messages`, `leads`) e traces no Langfuse Cloud.
