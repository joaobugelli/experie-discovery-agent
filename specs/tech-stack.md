# Tech Stack — Experiê Discovery Agent

Decisões técnicas que orientam e restringem a implementação da plataforma de discovery. O foco é manter a arquitetura enxuta, serverless, econômica e orientada à velocidade de iteração.

---

## 1. Visão Geral da Arquitetura

| Camada | Tecnologia | Justificativa / Restrição |
| --- | --- | --- |
| **Framework Fullstack** | **Next.js (App Router, React 19, TypeScript strict)** | Unifica frontend mobile-first, rotas de API serverless e streaming de respostas num único repositório e deploy. |
| **Hospedagem & Deploy** | **Vercel** | Deploy contínuo integrado ao GitHub, suporte nativo a Serverless Functions, Edge e streaming HTTP sem configuração de servidores. |
| **Inteligência Artificial (LLM & STT)** | **Google Gemini (via `@ai-sdk/google` ou `@google/genai`)** | Centraliza custos e credenciais em um único provedor. O modelo `gemini-1.5-flash` / `gemini-2.0-flash` oferece velocidade extrema, custo quase nulo e suporte multimodal nativo para áudio e texto. |
| **Gravação de Áudio (Client)** | **HTML5 MediaRecorder API** | API web nativa sem dependências pesadas, compatível com navegadores móveis (iOS Safari e Android Chrome). Grava em formato padrão (`audio/webm` ou `audio/mp4`). |
| **Banco de Dados & Storage** | **Supabase (PostgreSQL + Supabase Storage)** | Banco relacional gerenciado na nuvem com dashboard web intuitivo para visualização das tabelas de sessões/mensagens em tempo real, além de bucket para armazenamento dos áudios brutos. |
| **Acesso a Dados (ORM/Client)** | **Supabase JS Client (`@supabase/supabase-js`) & Drizzle ORM** | Tipagem estática consistente com TypeScript e consultas eficientes sem overhead de servidor. |
| **Observabilidade de LLM** | **Langfuse (com suporte a LangSmith via OpenTelemetry)** | Tracing em tempo real de cada interação do agente, custos, contagem de tokens, latência e separação de traces por `sessionId` e `campaignId`. |
| **Identificadores de Campanha** | **Nanoid (6-8 caracteres alfanuméricos URL-safe)** | Gera códigos opacos e curtos (ex: `/c/k8m2p9`) para links e QR Codes, garantindo que o respondente não deduza o público-alvo e mantendo o QR Code simples para leitura de câmera. |
| **Estilização & UI** | **Tailwind CSS + Lucide Icons** | Design responsivo mobile-first, minimalista e leve, alinhado à identidade urbana e descontraída da marca Experiê. |
| **Configuração de Pesquisas & Agentes** | **Composição Modular (Markdown Puro + JSON/Zod)** | Separação em camadas desacopladas: template mestre, metodologias (`the-mom-test.md`), personas (`experie-urban.md`), contextos (`dining-out-sp.md`), metas (`dining-habits-v1.md`) e manifestos de pesquisa (`Researches`) validados por **Zod**. |

---

## 2. Decisões Específicas e Justificativas

### 2.1 Inteligência Artificial e Agente
- **Provedor Unificado (Google Gemini):**
  - Evita espalhar custos entre provedores distintos. O Gemini processa áudio diretamente ou gera transcrições com fidelidade alta ao português brasileiro, mantendo respostas rápidas.
- **Motor de Orquestração & Calibração:**
  - **Calibração e Testes Locais (Fase 1):** Google ADK (Agent Development Kit) com a interface visual integrada **ADK Web** (`adk web`) para testar o agente no navegador, inspecionar tool calls e calibrar as perguntas antes do desenvolvimento do frontend final.
  - **Produção e Aplicação Web (Fase 2+):** Vercel AI SDK (`ai` + `@ai-sdk/google`) com hooks reativos (`useChat`) e streaming via Server-Sent Events (SSE).
- **Controle de Pacing e Encerramento Autônomo:**
  - **Injeção de Pacing:** A cada requisição, o motor injeta o estado temporal da entrevista (`current_turn` de `max_turns`), permitindo ao modelo saber se está na fase de abertura, aprofundamento investigativo ou síntese.
  - **Tool Calling (`conclude_interview`):** Quando o agente cumpre as metas do Mom Test ou conclui a exploração, ele invoca a ferramenta `conclude_interview(status, summary)`. O frontend escuta o evento da ferramenta e aciona o card de encerramento amigável com a captura voluntária de contato.
  - **Hard-Limit de Segurança:** Caso a conversa atinja `max_turns` sem chamada de ferramenta, o backend força a injeção de uma diretriz de encerramento imediato, evitando loops infinitos de diálogo.

### 2.2 Composição Modular de Prompts (Markdown Puro)
O System Prompt final é compilado a partir de um documento Markdown estruturado hierarquicamente, sem misturar sintaxes XML:
1. `config/templates/system-prompt.md`: O **Template Mestre** que estabelece a missão imutável do agente de discovery e as seções `# H1` para interpolação.
2. `config/methodologies/{name}.md`: Princípios de condução e armadilhas a evitar (ex: *The Mom Test*), estruturados em `## H2` e `### H3`.
3. `config/personas/{name}.md`: Tom de voz, identidade de marca e limites de simpatia (ex: *Experiê Urbano/Paulistano*).
4. `config/contexts/{name}.md`: Contexto do mercado ou setor em estudo (ex: *Decisões de Gastronomia em SP*).
5. `config/goals/{name}.md`: Metas investigativas detalhadas, perguntas de apoio e critérios de validação de fatos passados.
6. `config/researches/{name}.json`: Manifesto da pesquisa que amarra os arquivos acima, a hipótese central e limites de turno (validado em tempo de execução via **Zod**).
7. `config/campaigns/{hash}.json`: Mapeamento de distribuição contendo `hash_code`, `campaign_name`, `target_audience_description`, `research_id` e a flag `show_onboarding`.

### 2.3 Rastreabilidade de Campanhas e Privacidade
- **Hashes Opacas:** Para evitar que o respondente deduza em qual grupo de pesquisa foi classificado (evitando viés de resposta), as URLs e QR Codes usam hashes opacas (ex: `experie.app/c/k8m2p9`) geradas com `nanoid`.
- **Contexto Oculto:** O agente recebe a `target_audience_description` apenas como nota interna de ambientação, proibido de revelar o rótulo do segmento ao entrevistado.
- **Modelagem Relacional (Supabase):**
  - `researches`: Cadastro de pesquisas (`id`, `title`, `hypothesis_ref`, `methodology_ref`, `persona_ref`, `context_ref`, `goals_ref`, `max_turns`, `show_onboarding`, `onboarding_config`, `contact_capture`, `active`, `created_at`).
  - `campaigns`: Cadastro de campanhas/mídias físicas (`id`, `hash_code`, `campaign_name`, `target_audience_description`, `research_id`, `active`, `created_at`).
  - `sessions`: Registro de cada entrevista/acesso (`session_id`, `campaign_id`, `research_id`, `started_at`, `completed_at`, `status`, `current_turn`, `interview_summary`, `metadata`).
  - `messages`: Histórico da conversa (`id`, `session_id`, `role`, `content`, `turn_number`, `audio_url`, `trace_id`, `created_at`).
  - `session_goals`: Metas investigativas alcançadas no Mom Test (`id`, `session_id`, `goal_id`, `status`, `evidence`, `recorded_at`).
  - `leads`: Contatos opcionais coletados no fim (`id`, `session_id`, `contact_type`, `contact_value`, `consent`, `created_at`).

### 2.4 Observabilidade de IA e Traces (Langfuse)
- **Tracing por Sessão:** O `session_id` da entrevista é passado diretamente como `sessionId` no Langfuse, unificando a linha do tempo de todos os turnos de um respondente.
- **Rastreabilidade de Mensagens:** Para cada turno gerado pela LLM, o identificador do run (`trace_id`) é persistido na tabela `messages`, permitindo auditar o prompt exato, latência, tokens consumidos e tool calls de qualquer resposta.

### 2.5 Frontend e Experiência do Respondente (Mobile-First)
- **Onboarding Opcional de Tela Única:** Controlado pela flag `show_onboarding` e `onboarding_config` da pesquisa, preparando o respondente antes de iniciar o chat.
- **Interação Híbrida (Texto e Áudio):** O respondente pode alternar naturalmente entre digitação e botão de gravação de áudio no celular (`MediaRecorder`).
- **Transcrição Multimodal:** O áudio é transcrito via Gemini e inserido no histórico como texto, garantindo que o agente processe contexto leve e veloz.

### 2.6 Qualidade e Padrões de Engenharia
- **TypeScript strict mode:** Contratos tipados de ponta a ponta.
- **Validação com Zod:** Validação em runtime de todos os arquivos de configuração (`Researches`, `Campaigns`) e payloads de API.
- **Isolamento de Repositório (*Repository Pattern*):** Interface `ConfigRepository` desacoplada: implementação em arquivos locais na Fase 1 e migração transparente para Supabase na Fase 2.
