# Roadmap — Experie Discovery Agent

O roadmap organiza a sequência de implementação com foco **Agent-First**: calibrar e validar o comportamento do agente conversacional e sua adesão à metodologia *The Mom Test* antes de construir as camadas de interface e infraestrutura.

---

## Fase 1 — Motor do Agente & Calibração (Google ADK & "The Mom Test")
> **Especificação da feature:** [`specs/features/2026-10-05-agent-engine-calibration/`](./features/2026-10-05-agent-engine-calibration/requirements.md) (Concluído)

- [x] Inicializar ambiente de desenvolvimento (Node.js, TypeScript strict) e configurar credenciais (`GEMINI_API_KEY`, `.env.example`, `.gitignore`).
- [x] Criar os arquivos modulares base em Markdown:
  - `config/templates/system-prompt.md` (template mestre com papel de discovery);
  - `config/goals/goals-mvp-v1.md` (metas investigativas detalhadas, exemplos de perguntas e critérios de satisfação);
  - `config/hypotheses/hypotheses-mvp-v1.md` (hipótese central e premissas a testar);
  - `config/contexts/context-mvp-v1.md` (dinâmica de saída, restaurantes e decisão em SP);
  - `config/methodologies/metodologia-the-mom-test.md` (regras estritas, perguntas de fatos passados, vetos a validação de ideias);
  - `config/personas/experie-brand-voice.md` (tom de voz paulistano, acolhedor e colaborativo).
- [x] Criar o schema e loader de pesquisas (`Researches`) com validação via **Zod** (compondo os 5 Markdowns dinamicamente no template mestre).
- [x] Criar o 1º manifesto de pesquisa (`config/researches/research-problem-validation-v1.json`) com a hipótese de discovery de São Paulo.
- [x] Criar a estrutura de campanhas (`config/campaigns/demo-test.json`) com hash pública opaca, `campaign_name`, `target_audience_description` e `show_onboarding`.
- [x] Configurar agente com **Google ADK (Agent Development Kit)** e modelo Gemini (`gemini-3.1-flash-lite`).
- [x] Configurar tool calling para registro de metas (`record_goal_progress`) e encerramento de sessão (`conclude_interview`).
- [x] Subir e rodar o **ADK Web** (`adk web`) para disponibilizar a interface visual de chat local para testar, conversar com o agente e calibrar o tom e as perguntas do Mom Test até a aprovação.

## Fase 2 — Fundação Fullstack, Persistência (Supabase) & Observabilidade (Langfuse)
> **Especificação da feature:** [`specs/features/2026-10-06-fullstack-foundation-supabase-langfuse/`](./features/2026-10-06-fullstack-foundation-supabase-langfuse/requirements.md) (Concluído)
- [x] Refatoração/Alinhamento de Schemas da Fase 1:
  - Mover o controle de onboarding (`show_onboarding` e `onboarding_config`) de `Campaign` para `Research`.
  - Atualizar os schemas Zod e arquivos de configuração locais em `config/researches/` e `config/campaigns/`.
- [x] Inicializar o projeto **Next.js** (App Router, Tailwind CSS, Lucide Icons).
- [x] Definir o schema relacional no **Supabase** via migrations SQL:
  - `researches`: parâmetros do agente, limites de turno, flags e textos de onboarding, captura de contato.
  - `campaigns`: mídias/canais físicos (QR Code/link com hash opaca), `target_audience_description` e vínculo com `research_id`.
  - `sessions`: ciclo de vida de cada acesso (`session_id` como PK, `campaign_id`, `research_id`, status, metadata, `interview_summary`).
  - `messages`: histórico de mensagens (`id`, `session_id`, `role`, `content`, `turn_number`, `trace_id`).
  - `session_goals`: progresso e evidências das metas investigativas do Mom Test (`session_id`, `goal_id`, status, evidence).
  - `leads`: contatos voluntários pós-entrevista (`session_id`, `contact_type`, `contact_value`, `consent`).
- [x] Implementar a camada de repositório com Supabase (`SupabaseConfigRepository` e `SessionRepository`).
- [x] Conectar o motor do agente calibrado às rotas de API do Next.js (`/api/chat`) com Vercel AI SDK.
- [x] Integrar observabilidade com **Langfuse**:
  - Tracing por sessão (`sessionId = session.session_id`).
  - Associação de `traceId` a cada mensagem do assistente gravada no Supabase.
  - Métricas de latência, tokens e custos por campanha e pesquisa.

## Fase 3 — Experiência do Respondente (Mobile-First) & Ambientes de Dev
> **Especificação da feature:** [`specs/features/2026-10-06-respondent-experience-mobile-first/`](./features/2026-10-06-respondent-experience-mobile-first/requirements.md) (Concluído)

- [x] **Configuração do Supabase (Ambiente de Dev):**
  - Criar projeto de desenvolvimento no Supabase Cloud.
  - Aplicar migration inicial (`supabase/migrations/20261006000000_initial_schema.sql`).
  - Criar script de seed (`npm run db:seed`) para popular a pesquisa inicial e campanha demo (`demo-test`).
  - Configurar variáveis no `.env` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) e validar conexão.
- [x] **Configuração do Langfuse (Ambiente de Dev):**
  - Criar conta e projeto no Langfuse Cloud (`cloud.langfuse.com`).
  - Obter API Keys (Public, Secret e Host) e configurar no `.env`.
  - Validar envio e visualização de traces com metadados de sessão e campanha.
- [x] **Roteamento de Acesso e Resolução de Campanha:**
  - Suporte a rota de campanha `/c/[hash]` (URL limpa para QR Code) com fallback/redirecionamento para `/?c=[hash]`.
  - Validação da campanha via banco de dados e recuperação do manifesto de pesquisa associado.
- [x] **Tela de Onboarding Acolhedora:**
  - Apresentação contextualizada do Experie e do propósito do bate-papo (~3 min, sem respostas certas/erradas).
  - Respeitar a flag `show_onboarding`: se `false`, abrir o chat diretamente com transição/loading suave.
- [x] **Interface de Chat Mobile-First:**
  - Layout minimalista em Tailwind CSS, safe areas para mobile, balões de conversa e auto-scroll.
  - Streaming de resposta em tempo real e indicador de digitação (*typing indicator*).
- [x] **Fluxo de Encerramento e Captura de Contato:**
  - Bloqueio de novos inputs ao concluir a entrevista (`conclude_interview` ou `max_turns`).
  - Card empático de agradecimento e formulário voluntário de contato (e-mail / WhatsApp + opt-in) gravando na tabela `leads`.

## Fase 4 — Melhorias e Correções na UX, IU e conteúdo (Chat + Landing Page Institucional)
> **Especificação da feature:** [`specs/features/2026-10-08-ux-ui-content-refinements/`](./features/2026-10-08-ux-ui-content-refinements/requirements.md) (Concluído)

- [x] **Desacoplamento do Encerramento (Prompt vs. UI):** Corrigir bug de duplicidade da coleta de contato (está solicitando via agente e via UI). Remover a solicitação direta de WhatsApp/e-mail do prompt conversacional do agente, deixando o encerramento da conversa limpo, apenas com o agradecimento e card de contato.
- [x] **Melhoria no foco do componente de input de mensagem:** Após o envio, manter o cursor no campo de texto para permitir digitar a próxima mensagem sem clicar novamente.
- [x] **Refinamento de IU, UX e conteúdo do Card de Contato:** Revisar e fazer eventuais melhorias no design visual e conteúdo do componente `InterviewCompletedCard.tsx`.
- [x] **Refinamento de IU, UX e conteúdo da tela após conclusão da conversa:** Revisar e fazer eventuais melhorias no design visual e conteúdo da tela após conclusão da conversa.
- [x] **Validar captura do Consentimento do lead:**
  - Auditar o binding e envio do checkbox para garantir a gravação fiel do consentimento na tabela `leads` do Supabase.
  - Checkbox desmarcado por padrão com validação obrigatória no frontend e backend.
- [x] **Home Institucional (`/`):** Melhorias de UX, IU e conteúdo na landing page institucional de apresentação do Experie para visitantes que acessam a URL base (`r.experie.guide`), mantendo o redirecionamento inteligente quando houver o parâmetro `?c=[hash]`.

## Fase 5 — Refinamento de Prompts e Teste de Modelos para avaliar qualidade da conversa (Concluído)
> **Especificação da feature:** [`specs/features/2026-10-08-prompt-calibration-and-model-testing/`](./features/2026-10-08-prompt-calibration-and-model-testing/requirements.md) (Concluído)

- [x] **Refinamento exploratório dos prompts:**
  - Criação da suíte V2 e modularização de Papel/Missão (`config/roles/`) e Dinâmica (`config/dynamics/`).
  - Refinamento do tom de voz e concisão (mensagens curtas de 1 a 2 frases estilo WhatsApp).
  - Tratamento de edge cases e respostas a provocações (ex.: evitar textões explicativos).
  - Ajuste fino da metodologia *The Mom Test* e condução investigativa focada em fatos passados.
- [x] **Testes comparativos e análise qualitativa de modelos:**
  - Avaliação de qualidade, profundidade das perguntas e naturalidade do diálogo entre diferentes modelos Gemini.
  - Análise de impacto na latência percebida no chat mobile e consumo de tokens via Langfuse.
  - **Decisão:** Manutenção do `gemini-3.1-flash-lite` pelo melhor equilíbrio de velocidade/latência em mobile e custo.

## Fase 6 — Entrada por Áudio & Transcrição
> **Especificação da feature:** [`specs/features/2026-10-09-audio-input-transcription/`](./features/2026-10-09-audio-input-transcription/requirements.md) (Concluído)

- [x] **Melhoria no Campo de Mensagem (Auto-resize Vertical):**
  - Substituição do input por `<textarea>` expansível verticalmente para cima (1 linha até ~140px).
  - Quebra de linha natural (`break-words`), texto de ponta a ponta e barra dedicada inferior para botões de ação (Microfone e Seta para Cima).
  - Suporte a `Enter` para envio e `Shift + Enter` para quebra de linha.
- [x] **Gravação de Áudio Client (HTML5 MediaRecorder API):**
  - Criação do hook `useAudioRecorder` com suporte a codecs WebM (Android/Chrome) e MP4/AAC (iOS/Safari).
  - Duração máxima estrita de 3 minutos (03:00) com auto-stop e validação de duração mínima (> 1s).
  - Tratamento suave de permissão de microfone negada.
- [x] **Interface & Estados Visuais do Input de Chat:**
  - Alternância de estados: Repouso (textarea + mic + botão azul de envio) ↔ Gravando (lixeira vermelha + timer pulsante + check verde) ↔ Transcrevendo (spinner animado).
  - Transcrição preenchendo o textarea com auto-resize e botão azul ativado para revisão antes do envio.
- [x] **Pipeline Serverless de Transcrição com Gemini (`/api/transcribe`):**
  - Endpoint dedicado recebendo áudio em memória (zero storage) e chamando Gemini multimodal em PT-BR via `@google/genai` com `gemini-3.1-flash-lite`.
  - Validação de mimetype, tamanho (limite 4.5 MB) e testes unitários automatizados.
- [x] **Rastreabilidade de Origem (`input_type` no Supabase e Langfuse):**
  - Substituição de `audio_url` por `input_type` na tabela `messages` do Supabase via migration SQL.
  - Gravação automática de `'audio'` ou `'text'` conforme a origem da mensagem no chat e nos traces do Langfuse.

## Fase 7 — Refinamento de Conteúdo & Copies da Home (Landing Page)
> **Especificação da feature:** [`specs/features/2026-10-09-home-copy-refinements/`](./features/2026-10-09-home-copy-refinements/requirements.md) (Concluído)

- [x] **Hero Section:** Atualizar subtítulo de apresentação com proposta ampliada (gastronômica, cultural e lazer).
- [x] **Pilares de Proposta de Valor:**
  - Pilar 1: Experiências que combinam com você.
  - Pilar 2: Recomendações em que você confia.
  - Pilar 3: Compartilhe suas descobertas.
- [x] **Card de Captura de Lead (Acesso Antecipado):**
  - Atualizar título ("Seja um dos primeiros a ter acesso") e texto de apoio ("O experie guide ainda está em construção...").
  - Manter CTA "Quero acesso antecipado" e regras de consentimento.
- [x] **Bloco de Convite Físico / QR Code:**
  - Atualizar título ("Recebeu um QR code do experie?") e texto ("Escaneie o código para conversar sobre suas experiências na cidade e ajudar a construir o experie guide.").

## Fase 8 — Teste Ponta a Ponta & Deploy
> **Especificação da feature:** [`specs/features/2026-10-09-e2e-testing-and-deployment/`](./features/2026-10-09-e2e-testing-and-deployment/requirements.md) (Concluído)

- [x] Validações técnicas e testes de edge cases (campanha inválida, sessão concluída, typecheck, build e unit tests).
- [x] Criação de campanha definitiva de produção com hash alfanumérica de 8 caracteres (`k8m2p9x4`) e seed no Supabase.
- [x] Simulação local ponta a ponta da jornada do respondente (mobile/QR code, texto, áudio, conclusão e lead).
- [x] Configuração de deploy contínuo na **Vercel** via repositório **GitHub** com variáveis de ambiente.
- [x] Configuração do domínio customizado `r.experie.guide` na GoDaddy (registro CNAME) e emissão de SSL.
- [x] Validação da jornada completa em smartphone real e auditoria no Langfuse Cloud e Supabase Cloud.

## Fase 9 — Melhorias e ajustes finos de IU/UX e coleta dos dados

- **Tipografia Global (Inter):** [`specs/features/2026-10-11-font-family-inter/`](./features/2026-10-11-font-family-inter/requirements.md) (Concluído)
  - [x] Importar `Inter` via `next/font/google` e configurar como fonte sans global em `src/app/layout.tsx` e `src/app/globals.css`.
  - [x] Preservar a fonte `Urbanist` exclusivamente para o logotipo textual (*"experie"*) sob a classe `.font-urbanist`.
  - [x] Calibrar os pesos tipográficos nos componentes: títulos (`h1`, `h2`, `h3`) com referência em peso 500 (`font-medium`), parágrafos com peso 400 (`font-normal`) e botões com contraste adequado.
  - [x] Validação técnica (typecheck e build) e validação visual das telas com o usuário.
- **Desativar Auto-focus do Input no Mobile:** [`specs/features/2026-10-11-disable-mobile-autofocus/`](./features/2026-10-11-disable-mobile-autofocus/requirements.md) (Concluído)
  - [x] Criação do utilitário `isTouchDevice()` seguro para SSR via `pointer: coarse` e fallbacks de touch.
  - [x] Fechamento imediato do teclado virtual nativo via `blur()` ao enviar mensagem em dispositivos touch.
  - [x] Condicionamento do foco contínuo pós-loading e pós-transcrição de áudio exclusivamente para dispositivos não-touch (desktop).
  - [x] Testes unitários para `isTouchDevice` e validação de build sem regressões.
- **Ajuste de Scroll e Visibilidade do Indicador de Loading/Digitando:** [`specs/features/2026-10-11-scroll-and-typing-indicator-visibility/`](./features/2026-10-11-scroll-and-typing-indicator-visibility/requirements.md) (Concluído)
  - [x] Ajustar o espaçamento inferior e classes de rolagem da área de mensagens em `ChatContainer.tsx`.
  - [x] Implementar auto-scroll resiliente a reajuste de viewport / fechamento de teclado móvel via `mainRef`, `visualViewport` listener e disparos temporizados.
  - [x] Garantir visibilidade desobstruída do indicador de loading e da última mensagem sem necessidade de rolagem manual.
  - [x] Validações técnicas (typecheck, tests, build) e funcionais em mobile e desktop.
- **Padronização do Título da Aba (Title Tag):** [`specs/features/2026-10-11-page-title-standardization/`](./features/2026-10-11-page-title-standardization/requirements.md) (Concluído)
  - [x] Alterar o metadado `title` raiz em `src/app/layout.tsx` para `'experie guide'`.
  - [x] Validações técnicas (typecheck, build e suíte de testes unitários).
- **Rastreamento de Disparo de Tools e Padronização de Traces no Langfuse:** [`specs/features/2026-10-18-langfuse-tool-tracing/`](./features/2026-10-18-langfuse-tool-tracing/requirements.md) (Concluído)
  - [x] Padronizar o nome do trace de turno no Langfuse para `'interview-turn'` (mantendo `turn_number` nos metadados).
  - [x] Criar `TelemetryService.recordToolCall()` gerando observations filhas do tipo `tool` (`asType: 'tool'`) vinculadas ao trace ativo do turno.
  - [x] Instrumentar `record_goal_progress` e `conclude_interview` em `/api/chat` (incluindo o fallback de texto `extractAndRecordMissedGoals` com `source: 'text_fallback'`) e preencher `metadata.tools_called`.
  - [x] Validações técnicas (typecheck, suíte de testes unitários e build).
- **Detalhamento de Atributos, Estado de Metas e Exportação JSON das Tools no Langfuse:** [`specs/features/2026-10-18-langfuse-tool-telemetry-details/`](./features/2026-10-18-langfuse-tool-telemetry-details/requirements.md) (Concluído)
  - [x] Criar parser de critérios de metas (`src/utils/goal-criteria-parser.ts`) compatível com `v1`, `v2` e `v3` e construtor de snapshots antes/depois (`GoalsStateSnapshot`).
  - [x] Enriquecer `TelemetryService` com `ToolExecutionRecord` (IDs de correlação, ordem de execução, timestamps de início/fim, status de execução, estado das metas antes/depois, motivo/decisão de conclusão) e `DISCOVERY_TOOL_SCHEMAS`.
  - [x] Embutir `tool_executions`, `tool_schemas`, `goals_state_initial` e `goals_state_final` no trace principal do turno e nas observations filhas em `/api/chat`.
  - [x] Criar script CLI `npm run telemetry:export` (`scripts/export-langfuse-traces.ts`) para exportação JSON estruturada de traces e observations filhas.
  - [x] Validações técnicas (typecheck, suíte de testes unitários e build).
- **Calibração da Suíte V3 e Metodologia The Mom Test V4 (Exploratória e Sem Controle de Metas por Tools):** [`specs/features/2026-11-03-mom-test-v4-exploratory-no-tools/`](./features/2026-11-03-mom-test-v4-exploratory-no-tools/requirements.md) (Concluído)
  - [x] Criação e seed da suíte de pesquisa `v3` (`research-problem-validation-v3`, campanhas `demo-test-v3` e `p4v9x2m7`).
  - [x] Revisão e integração dos 5 módulos do System Prompt `v4` (`goals-mvp-v4.md`, `hypotheses-mvp-v4.md`, `metodologia-the-mom-test-v4.md`, `experie-brand-voice-v4.md`, `conversation-dynamics-v4.md`) e alinhamento de `role-discovery-v4.md`.
  - [x] Configuração de `research-problem-validation-v4.json`, campanha `teste-v4.json` e atualização de `scripts/seed-supabase.ts`.
  - [x] Remoção de `record_goal_progress` das ferramentas expostas ao agente (`src/app/api/chat/route.ts` e `src/agent.ts`), proteção contra encerramento automático por metas vazias e alinhamento de `conclude_interview` aos novos critérios de conclusão (`completed` vs `timed_out` e preservação de `summary`).

---

## Próximos Passos (Pós-V1)
- [ ] Agente de Síntese de Insights para compilar padrões de dor e cruzar dados entre campanhas.
- [ ] Interface de chat para o fundador conversar diretamente com o compilado de entrevistas.

---

## Backlog
Para ver as anotações de melhorias futuras, consulte [`specs/backlog.md`](./backlog.md)
