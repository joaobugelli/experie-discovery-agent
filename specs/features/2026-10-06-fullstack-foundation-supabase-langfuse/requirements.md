# Requirements — Fundação Fullstack, Persistência (Supabase) & Observabilidade (Langfuse)

## Objetivo e Escopo
Construir a fundação de infraestrutura de backend da plataforma Experiê Discovery Agent utilizando Next.js (App Router em modo API/Serverless), integrando a persistência relacional completa no Supabase e a observabilidade de LLM via Langfuse.

O objetivo é permitir que uma conversa conduzida pelo motor calibrado do agente (desenvolvido na Fase 1) seja acionada via rota HTTP /api/chat, tenha todo o seu ciclo de vida (session_id, mensagens, metas alcançadas e leads) persistido de forma consistente no banco de dados e seus traces auditados no Langfuse.

A interface gráfica de usuário (frontend/chat visual) fica explicitamente reservada para as fases subsequentes.

---

## Comportamento Esperado

### 1. Refatoração de Schemas da Pesquisa (Onboarding)
- O controle de exibição de onboarding (show_onboarding: boolean) e sua configuração de apresentação (onboarding_config: { title, description, estimated_time }) pertencem ao manifesto da **Pesquisa** (Research), desonerando a **Campanha** (Campaign).
- A Campanha continua responsável pela mídia de distribuição (hash_code de QR Code / link, campaign_name, 	arget_audience_description e esearch_id).

### 2. Ciclo de Vida da Sessão e Persistência no Supabase
- Ao receber uma interação ou iniciar um fluxo, a rota /api/chat valida a existência da campanha (hash_code) ou pesquisa (esearch_id) e recupera/cria uma sessão (session_id).
- Cada mensagem enviada pelo usuário (ole: "user") e cada resposta gerada pelo agente (ole: "assistant") devem ser persistidas na tabela messages.
- Quando o agente registrar o cumprimento de uma meta investigativa via tool call (ecord_goal_progress), o registro deve ser inserido em session_goals.
- Quando o agente concluir a entrevista via tool call (conclude_interview), o status da sessão em sessions é atualizado para completed junto com o resumo gerado.
- Se o respondente fornecer voluntariamente seu contato no encerramento, o lead deve ser persistido em leads vinculado ao session_id.

### 3. Observabilidade com Langfuse
- Toda requisição ao modelo Google Gemini gerenciada pela rota /api/chat deve ser rastreada pelo Langfuse.
- O sessionId do trace no Langfuse deve ser idêntico ao session_id da sessão da conversa.
- O identificador único do trace (	race_id ou un_id) deve ser armazenado na linha correspondente da mensagem em messages para permitir auditoria direta.
- Metadados como campaign_id, esearch_id, modelo utilizado, contagem de tokens e latência devem ser computados e visíveis no Langfuse.

### 4. Tratamento de Erros e Casos de Borda
- Se uma campanha inativa (ctive: false) ou inexistente for consultada, a API deve responder com erro 404 Not Found informando que a campanha não está disponível.
- Se a chamada à LLM falhar ou sofrer timeout, a transação deve registrar a tentativa, não corromper o histórico e retornar erro amigável ao cliente HTTP.

---

## Restrições e Decisões Técnicas

1. **Framework Backend:** Next.js (App Router, Node.js runtime) na raiz do projeto, expondo rotas em src/app/api/chat/route.ts.
2. **Motor de IA em Produção:** Google Gemini com o modelo calibrado `gemini-3.1-flash-lite` (via @google/genai ou @ai-sdk/google).
3. **Banco de Dados & Acesso:** Supabase (PostgreSQL gerenciado) acessado via cliente oficial @supabase/supabase-js.
4. **Isolamento em Camadas (Repository Pattern):**
   - ConfigRepository: Interface existente com implementação SupabaseConfigRepository (com fallback ou seed para arquivos locais em config/).
   - SessionRepository: Interface para controle de sessões, mensagens, metas e leads.
5. **Observabilidade:** **Langfuse Cloud (Free Tier)** integrado via API e SDK oficial (langfuse), utilizando credenciais de ambiente (LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY, LANGFUSE_BASE_URL).

---

## Fora do Escopo
- Telas visuais de onboarding e interface gráfica de chat com Tailwind (Fase 3).
- Gravação de áudio no navegador e transcrição multimodal de voz (Fase 4).
- Autenticação com login/senha para o usuário respondente (o acesso do entrevistado é anônimo via hash de campanha/QR Code).
