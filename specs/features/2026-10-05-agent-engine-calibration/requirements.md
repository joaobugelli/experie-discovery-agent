# Requirements — Motor do Agente & Calibração (Fase 1)

## Objetivo e escopo
Inicializar a base de execução Node.js/TypeScript e implementar o motor do agente conversacional de Customer Discovery, permitindo sua calibração interativa via Google ADK Web antes de desenvolver as camadas de frontend web e persistência em banco.

A funcionalidade compreende o carregamento de configurações de pesquisas e campanhas com validação Zod, a compilação dinâmica do System Prompt a partir dos Markdowns modulares, a orquestração do diálogo com modelos Gemini via Google ADK e a disponibilização de ferramentas (`record_goal_progress` e `conclude_interview`).

## Comportamento esperado
- **Validação de Configurações:** O sistema deve validar schemas de pesquisas (`config/researches/*.json`) e campanhas (`config/campaigns/*.json`) via Zod. Erros de schema ou arquivos inexistentes devem gerar exceções explícitas na inicialização.
- **Compilação de Prompt:** O compilador deve ler o template mestre (`system-prompt.md`) e injetar exclusivamente os conteúdos dos 5 arquivos Markdown modulares da pesquisa (`goals`, `hypothesis`, `context`, `methodology`, `persona`), além do controle de pacing (`current_turn`, `max_turns`). A ordem das seções no prompt deve ser:
  1. Objetivos do Discovery
  2. Hipóteses para Serem Investigadas
  3. Contexto do Mercado
  4. Metodologia de Condução
  5. Identidade e Tom de Voz
  6. Dinâmica, Pacing e Encerramento
  Dados de campanha (`target_audience_description`, `campaign_name`, etc.) são de uso estritamente gerencial/interno e NÃO devem ser injetados no System Prompt.
- **Aderência à Metodologia de Condução:**
  - O agente deve iniciar a conversa estabelecendo o tom acolhedor e focado no usuário.
  - O agente deve investigar comportamentos passados concretos e hábitos reais, sem fazer perguntas sobre intenções futuras ou validar ideias de produtos.
  - As mensagens do agente devem ser concisas (1 a 2 perguntas por turno).
- **Rastreamento de Metas (`record_goal_progress`):**
  - O agente deve invocar a ferramenta `record_goal_progress(goal_id, evidence_summary)` quando o respondente fornecer fatos concretos que satisfaçam uma meta da pesquisa.
- **Encerramento da Entrevista (`conclude_interview`):**
  - O agente deve invocar a ferramenta `conclude_interview(status, summary, contact_prompt_shown)` quando as metas forem cobertas ou ao atingir o limite de turnos (`max_turns`).
  - O agente deve realizar um encerramento cordial e empático, apresentando a captura opcional de contato configurada na pesquisa.
- **Interface de Calibração (ADK Web):**
  - O desenvolvedor/fundador deve conseguir executar o comando do ADK Web para interagir via chat local no navegador, inspecionando prompts, respostas e chamadas de ferramentas.

## Restrições e decisões
- **Node.js & TypeScript:** TypeScript com `strict: true` e módulos ES (`NodeNext` / `ESNext`).
- **Segurança de Credenciais:** `GEMINI_API_KEY` mantida exclusivamente em `.env` local (ignorado pelo `.gitignore`), nunca commitada no Git.
- **Google ADK & Gemini:** Utilização do Google Agent Development Kit com modelos `gemini-1.5-flash` ou `gemini-2.0-flash`.
- **Desacoplamento de Campanhas:** Campanhas existem para controle de distribuição e agregação gerencial. O System Prompt é montado 100% a partir dos 5 blocos Markdown da pesquisa (`goals`, `hypothesis`, `context`, `methodology`, `persona`) e controle de turnos, sem contaminação por dados de campanha.
- **Isolamento de Repositório:** A leitura de campanhas e pesquisas deve seguir uma interface (`ResearchRepository` / `CampaignRepository`) desacoplada, facilitando a posterior transição para o Supabase.

## Fora do escopo
- Aplicação e telas Next.js (Fase 2).
- Persistência de sessões e mensagens no Supabase (Fase 2).
- Gravação e envio de áudio no cliente (Fase 4).
- Integração de observabilidade com LangSmith/Langfuse (será realizada na etapa imediatamente posterior à calibração).
