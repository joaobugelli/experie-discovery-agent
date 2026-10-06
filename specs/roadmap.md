# Roadmap — Experiê Discovery Agent

O roadmap organiza a sequência de implementação com foco **Agent-First**: calibrar e validar o comportamento do agente conversacional e sua adesão à metodologia *The Mom Test* antes de construir as camadas de interface e infraestrutura.

---

## Fase 1 — Motor do Agente & Calibração (Google ADK & "The Mom Test")
- [ ] Inicializar ambiente de desenvolvimento (Node.js, TypeScript strict) e configurar credenciais (`GEMINI_API_KEY`).
- [x] Criar os arquivos modulares base em Markdown:
  - `config/templates/system-prompt.md` (template mestre com papel de discovery);
  - `config/methodologies/the-mom-test.md` (regras estritas, perguntas de fatos passados, vetos a validação de ideias);
  - `config/personas/experie-urban.md` (tom de voz paulistano, acolhedor e colaborativo);
  - `config/contexts/dining-out-sp.md` (dinâmica de saída, restaurantes e decisão em SP);
  - `config/goals/dining-habits-v1.md` (metas investigativas detalhadas, exemplos de perguntas e critérios de satisfação).
- [ ] Criar o schema e loader de pesquisas (`Researches`) com validação via **Zod** (compondo os 4 Markdowns dinamicamente no template mestre).
- [x] Criar o 1º manifesto de pesquisa (`config/researches/gastronomia-sp-v1.json`) com a hipótese de discovery de São Paulo.
- [x] Criar a estrutura de campanhas (`config/campaigns/demo-test.json`) com hash pública opaca, `campaign_name`, `target_audience_description` e `show_onboarding`.
- [ ] Configurar agente com **Google ADK (Agent Development Kit)** e modelo Gemini (`gemini-1.5-flash` / `gemini-2.0-flash`).
- [ ] Configurar tool calling para encerramento de sessão (`conclude_interview`).
- [ ] Subir e rodar o **ADK Web** (`adk web`) para disponibilizar a interface visual de chat local para você testar, conversar com o agente e calibrar o tom e as perguntas do Mom Test até a aprovação.
- [ ] Configurar observabilidade com **Langfuse** para analisar traces, respostas e avaliar a qualidade das perguntas.

## Fase 2 — Fundação Fullstack & Persistência (Supabase)
- [ ] Inicializar o projeto **Next.js** (App Router, Tailwind CSS, Lucide Icons).
- [ ] Definir o schema relacional no **Supabase** (tabelas: `campaigns`, `sessions`, `messages`, `leads`).
- [ ] Implementar camada de persistência para gravar automaticamente o histórico da conversa, metadados da sessão e leads.
- [ ] Conectar o motor do agente já calibrado às rotas de API do Next.js (`/api/chat`).

## Fase 3 — Experiência do Respondente (Mobile-First)
- [ ] Criar tela de onboarding única e acolhedora com a identidade Experiê e captura de parâmetros de campanha/QR Code (`?c=...` ou rota dinâmica).
- [ ] Desenvolver interface de chat fluida, mobile-first, com streaming em tempo real e indicador de digitação (*typing indicator*).
- [ ] Implementar fluxo de encerramento empático com componente de captura voluntária de contato (e-mail / WhatsApp).

## Fase 4 — Entrada por Áudio & Transcrição
- [ ] Implementar gravação de áudio no navegador mobile (HTML5 MediaRecorder API).
- [ ] Criar pipeline de envio e transcrição de áudio com Gemini.
- [ ] Integrar respostas em áudio transcritas diretamente no fluxo da conversa do chat.

## Fase 5 — Teste Ponta a Ponta & Deploy
- [ ] Testar jornada completa simulando acesso por QR Code em smartphone.
- [ ] Configurar variáveis de ambiente e deploy na **Vercel**.
- [ ] Validar recebimento de traces no Langfuse e registros no Supabase em produção.

---

## Próximos Passos (Pós-V1)
- [ ] Agente de Síntese de Insights para compilar padrões de dor e cruzar dados entre campanhas.
- [ ] Interface de chat para o fundador conversar diretamente com o compilado de entrevistas.
