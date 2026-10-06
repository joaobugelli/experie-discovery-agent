# Plan — Fundação Fullstack, Persistência (Supabase) & Observabilidade (Langfuse)

## Grupo 1 — Alinhamento de Schemas e Contratos (Fase 1 Refactoring)
1. Atualizar o schema Zod ResearchSchema em src/types/schemas.ts para incluir show_onboarding: z.boolean().default(false) e onboarding_config: z.object({...}).optional().
2. Remover show_onboarding de CampaignSchema em src/types/schemas.ts.
3. Atualizar os manifestos locais:
   - Adicionar show_onboarding: true e onboarding_config em config/researches/research-problem-validation-v1.json.
   - Remover show_onboarding de config/campaigns/demo-test.json.
4. Executar a suíte de testes existente (
pm test) para garantir retrocompatibilidade.

## Grupo 2 — Modelagem Relacional & Migrations do Supabase
1. Criar a pasta supabase/migrations/ e o arquivo SQL 20261006000000_initial_schema.sql contendo:
   - Tabela esearches (com colunas para referências de prompt, onboarding e metadados).
   - Tabela campaigns (com hash_code único, esearch_id como FK).
   - Tabela sessions (session_id UUID como PK, campaign_id, esearch_id, status, interview_summary, metadata).
   - Tabela messages (id, session_id FK, ole, content, 	urn_number, 	race_id).
   - Tabela session_goals (id, session_id FK, goal_id, status, evidence, ecorded_at).
   - Tabela leads (id, session_id FK, contact_type, contact_value, consent).
   - Índices para buscas rápidas (campaigns.hash_code, messages.session_id, sessions.session_id).
2. Criar script de seed ou utilitário TypeScript para popular esearches e campaigns a partir dos arquivos locais em config/.

## Grupo 3 — Camada de Dados e Repositórios
1. Instalar cliente Supabase (@supabase/supabase-js) e configurar variáveis de ambiente em .env.example.
2. Definir a interface SessionRepository em src/repositories/session-repository.ts com métodos:
   - createSession(data)
   - getSession(sessionId)
   - updateSessionStatus(sessionId, status, summary)
   - ddMessage(sessionId, message)
   - getMessages(sessionId)
   - ecordGoal(sessionId, goal)
   - saveLead(sessionId, lead)
3. Implementar SupabaseSessionRepository e SupabaseConfigRepository.

## Grupo 4 — Inicialização do Next.js & Endpoint de API (/api/chat)
1. Instalar dependências necessárias do Next.js e Vercel AI SDK (
ext, eact, eact-dom, i, @ai-sdk/google).
2. Configurar 
ext.config.mjs e 	sconfig.json para suporte a rotas do Next.js na raiz.
3. Criar a rota de API src/app/api/chat/route.ts:
   - Validar session_id ou hash_code no payload da requisição.
   - Carregar histórico da conversa e prompt compilado via PromptCompiler.
   - Executar a chamada de streaming ou conclusão com Gemini via Vercel AI SDK.
   - Persistir novas mensagens em segundo plano no Supabase.

## Grupo 5 — Observabilidade com Langfuse
1. Instalar SDK do Langfuse (langfuse).
2. Configurar cliente Langfuse com chaves de ambiente (LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY, LANGFUSE_BASE_URL).
3. Conectar o trace à execução do LLM passando sessionId = session_id e metadata (campaign_id, esearch_id).
4. Capturar o 	race_id retornado e gravá-lo no registro de messages no Supabase.

## Grupo 6 — Verificação, Testes e Evidências
1. Criar testes automatizados para SessionRepository e rotas de validação.
2. Criar script executável scripts/test-chat-endpoint.ts que simula um ciclo completo (criação de sessão, envio de mensagem, verificação de persistência no banco e trace).
3. Executar validações de alidation.md e registrar evidências.
