# Plan — Motor do Agente & Calibração (Fase 1)

## Grupo 1 — Fundação, Configuração & Schemas Zod
1. Inicializar o ambiente do projeto (`package.json`, `tsconfig.json`) com suporte a TypeScript strict e módulos ES.
2. Configurar dependências essenciais: `@google/genai` (ou Google ADK correspondente), `zod`, `dotenv`, e ferramentas de desenvolvimento/teste (`vitest`, `tsx`, `typescript`).
3. Definir os schemas de validação Zod:
   - `ResearchSchema` (`id`, `title`, `hypothesis`, `methodology`, `persona`, `context`, `goals`, `max_turns`, `contact_capture`).
   - `CampaignSchema` (`hash_code`, `campaign_name`, `target_audience_description`, `research_id`, `show_onboarding`, `active`).
4. Criar o repositório baseado em arquivos (`LocalConfigRepository`) para ler e validar os JSONs de pesquisas (`config/researches/`) e campanhas (`config/campaigns/`).

## Grupo 2 — Compilador Modular de Prompts
1. Implementar o serviço de compilação de prompt (`PromptCompiler`):
   - Ler o template mestre `config/templates/system-prompt.md`.
   - Carregar dinamicamente os 5 Markdowns modulares da pesquisa (`config/goals/{goals}.md`, `config/hypotheses/{hypothesis}.md`, `config/contexts/{context}.md`, `config/methodologies/{methodology}.md`, `config/personas/{persona}.md`).
   - Interpolar as seções na ordem definida (Objetivos, Hipóteses, Contexto, Metodologia, Persona) e os controles de pacing (`current_turn`, `max_turns`).
2. Implementar injeção dinâmica de pacing (`current_turn` vs `max_turns`) para atualizar o estado temporal a cada turno do diálogo.

## Grupo 3 — Ferramentas (Tools) & Orquestração com Google ADK
1. Definir e implementar as ferramentas do agente:
   - `record_goal_progress(goal_id: string, evidence_summary: string)`: Registra evidências concretas obtidas para metas específicas.
   - `conclude_interview(status: "completed" | "timed_out", summary: string, contact_prompt_shown: boolean)`: Conclui a entrevista e aciona encerramento cordial.
2. Configurar a definição do agente no Google ADK com modelo Gemini (`gemini-2.0-flash` ou `gemini-1.5-flash`), ferramentas acopladas e System Prompt compilado.
3. Configurar script de inicialização do ADK Web para disponibilizar o chat visual local de calibração.

## Grupo 4 — Verificação e Evidências
1. Criar e executar testes automatizados com Vitest para schemas Zod e compilação do prompt.
2. Subir o ambiente do ADK Web e realizar sessões de entrevista de teste.
3. Validar se o agente faz perguntas focadas em fatos passados (The Mom Test) e se aciona `record_goal_progress` e `conclude_interview`.
4. Executar os critérios de [validation.md](file:///c:/Users/joaoa/projetos/experie/experie-discovery-agent/specs/features/2026-10-05-agent-engine-calibration/validation.md) e registrar evidências.
