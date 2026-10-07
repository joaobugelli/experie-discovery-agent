# Requirements — Experiência do Respondente (Mobile-First) & Ambientes de Dev

## Objetivo e escopo
Esta fase tem dois grandes objetivos interligados:
1. **Configuração dos Ambientes de Desenvolvimento:** Estabelecer as instâncias reais de desenvolvimento do **Supabase** (PostgreSQL com schema relacional e seed de dados) e do **Langfuse** (observabilidade de LLM em tempo real) para garantir que a aplicação web rode com persistência e telemetria funcionais de ponta a ponta.
2. **Experiência Conversacional do Respondente (Mobile-First):** Construir a interface web voltada para o respondente que acessa pelo celular via link direto ou QR Code físico. O fluxo compreende a resolução segura da campanha por hash opaca, tela de onboarding acolhedora (ou transição direta caso desativada), chat conversacional fluido com streaming e auto-scroll, e card empático de encerramento com captura voluntária de leads.

---

## Comportamento esperado

### 1. Resolução de Campanha e Roteamento
- **Rota canônica de campanha:** O respondente acessa via `/c/[hash]` (ex: `/c/demo-test` ou hash alfanumérica).
- **Compatibilidade com Query Param:** Se o usuário acessar `/?c=[hash]`, a aplicação redireciona automaticamente para `/c/[hash]`.
- **Acesso sem identificador (Home Básica):** Caso acesse a raiz (`/`) sem parâmetros de campanha, a aplicação exibe uma landing page institucional minimalista e acolhedora sobre o Experiê (proposta de valor, identidade da marca e um convite institucional). Se o acesso contiver query `/?c=[hash]`, ocorre redirecionamento imediato para `/c/[hash]`.
- **Resolução de dados:** Ao acessar `/c/[hash]`, o servidor/cliente resolve a campanha no banco (`campaigns`), verifica se está ativa, obtém a pesquisa associada (`researches`) e cria ou recupera a sessão do respondente (`sessions`).

### 2. Prevenção de Respostas Duplicadas
- **Controle por Dispositivo/Navegador:** Ao finalizar a entrevista de uma determinada campanha, a aplicação grava no navegador do respondente (via cookie seguro ou `localStorage` com a chave `experie_completed_[hash]`) o registro de conclusão associado à `session_id`.
- **Comportamento ao Reabrir o Link:** Se o respondente tentar acessar `/c/[hash]` novamente após já ter finalizado a pesquisa, a aplicação identifica o estado e exibe uma tela amigável de "Entrevista já realizada":
  - Mensagem de agradecimento reforçando que a contribuição dele já foi registrada com sucesso.
  - Opção de atualizar o contato deixado ou visitar a home do Experiê.
  - O chat e o onboarding não são reabertos para evitar poluição de dados na pesquisa.

### 3. Fluxo de Onboarding
- **Com Onboarding ativo (`show_onboarding: true`):**
  - Exibe tela única, limpa e acolhedora com a identidade visual do Experiê.
  - Apresenta uma contextualização breve sobre a pesquisa (ex: dinâmica de saídas em SP), enfatizando que é uma conversa rápida de ~3 minutos, sem respostas certas ou erradas.
  - Botão de ação único e destacado: *"Iniciar conversa"* ou *"Bora conversar"*.
- **Sem Onboarding (`show_onboarding: false`):**
  - O respondente é direcionado diretamente para o chat, exibindo apenas um loading / splash suave de inicialização da sessão.

### 4. Interface de Chat Mobile-First
- **Layout responsivo:** Otimizado prioritariamente para telas de smartphones (375px a 430px de largura), ocupando 100% da altura da viewport móvel com tratamento de safe areas (iOS Safari e Android Chrome).
- **Balões de mensagem:**
  - Balões do assistente: identidade Experiê, tom acolhedor e visual moderno.
  - Balões do usuário: visual contrastante e alinhado à direita.
- **Interação e Feedback:**
  - Auto-scroll automático e suave sempre que novas mensagens ou fragmentos de streaming chegarem.
  - Indicador de digitação (*typing indicator*) enquanto o agente prepara a resposta.
  - Streaming em tempo real da resposta do modelo Gemini via Vercel AI SDK.
- **Controle de turno:** Injeção do pacing da conversa no prompt a cada turno (`turn_number` de `max_turns`).

### 5. Encerramento Empático & Captura de Contato (Leads)
- **Gatilho de encerramento:** Disparado quando o agente invoca a tool `conclude_interview` ou quando o limite de turnos (`max_turns`) é atingido.
- **Comportamento da interface:**
  - O campo de envio de novas mensagens é bloqueado de forma amigável.
  - Renderiza um card final de agradecimento empático pelo tempo e pelas histórias compartilhadas.
  - Apresenta um formulário opcional e voluntário para o respondente deixar seu contato (e-mail ou WhatsApp) e checkbox de consentimento para ser chamado para novidades ou testes do Experiê.
  - O envio do contato registra o registro na tabela `leads` no Supabase via `/api/leads`.
  - Salva o estado de conclusão localmente para prevenção de respostas duplicadas.

---

## Restrições e decisões arquiteturais

- **Next.js App Router & Tailwind CSS:** Frontend construído inteiramente dentro de `src/app/` com layout responsivo mobile-first e styling utilitário via Tailwind CSS.
- **Ambiente de Desenvolvimento Supabase:**
  - Execução da migration SQL `supabase/migrations/20261006000000_initial_schema.sql`.
  - Script de seed `scripts/seed-supabase.ts` (ou comando `npm run db:seed`) para popular a pesquisa inicial `research-problem-validation-v1` e a campanha `demo-test`.
- **Ambiente de Desenvolvimento Langfuse:**
  - Conexão com projeto criado no Langfuse Cloud via chaves de API.
  - Cada mensagem do assistente enviada na conversa gera um trace associado ao `sessionId` e grava o `trace_id` no Supabase.
- **Contratos de Dados:**
  - Validação via Zod para as rotas `/api/chat` e `/api/leads`.

---

## Fora do escopo

- **Entrada e Transcrição de Áudio (Fase 4):** A captura via microfone (MediaRecorder API) e a transcrição via Gemini serão implementadas na Fase 4. Nesta Fase 3, a interação é exclusivamente via digitação de texto.
- **Autenticação / Login de Respondente:** Acesso 100% público e anônimo através do link/hash da campanha.
- **Painel Administrativo do Fundador:** Criação ou edição de campanhas via dashboard web fica para versões futuras (configuração mantida via migrations/seeds/JSONs).
