# Mission — Experiê Discovery Agent

## Problema
Fundadores precisam validar dores reais de mercado antes de construir soluções, mas métodos tradicionais falham:
1. **Entrevistas manuais não escalam** e consomem muito tempo para atingir amostragem significativa.
2. **Formulários estáticos (typeforms/surveys) são frios, engessados** e geram dados rasos sem capacidade de aprofundar em respostas ambíguas.
3. **Viés da cortesia (*The Mom Test*):** Quando perguntadas sobre ideias futuras ou soluções hipotéticas, as pessoas mentem ou são excessivamente gentis. A validação real exige investigar comportamentos passados concretos, hábitos atuais, frustrações reais e o que as pessoas de fato fazem (e gastam tempo/dinheiro) para contornar seus problemas.

No contexto específico do **Experiê em São Paulo**, o desafio é entender a fundo a dinâmica da tomada de decisão de saída gastronômica e cultural:
- Por que as pessoas escolhem sair ou ficar em casa em determinado dia?
- O que as impede de explorar lugares novos e as faz repetir sempre os mesmos restaurantes conhecidos?
- Qual é o risco percebido e a fricção envolvida ao tentar uma experiência nova na cidade?

## Público
- **Respondente (Cliente Potencial / Paulistano):**
  - Pessoa que reside ou frequenta São Paulo e recebe um QR Code físico (ex: entrega em casa, panfleto, display de parceiro) ou link direto.
  - Acessa via smartphone pelo navegador móvel, esperando uma interação rápida, acolhedora, humana e sem burocracia (sem login ou senhas).
- **Fundador / Time de Produto (Experiê):**
  - Precisa distribuir pesquisas segmentadas por grupos e locais físicos.
  - Acompanha o andamento das conversas em tempo real.
  - Precisa compilar as transcrições e respostas estruturadas para validar hipóteses e alimentar futuras análises de inteligência.

## Visão e capacidades principais
O **Experiê Discovery Agent** é uma experiência conversacional mobile-first orientada pela metodologia do *The Mom Test*, com identidade autêntica, colaborativa e urbana do Experiê.

### Capacidades Principais (Ciclo de Vida do Discovery)
1. **Criação e Gestão de Pesquisas (Researches):**
   - Estruturação modular de pesquisas de discovery para validar hipóteses de negócio.
   - Composição desacoplada de metodologia (*The Mom Test*), persona da marca, contexto do setor e metas de exploração.
2. **Geração e Distribuição de Campanhas:**
   - Criação de campanhas associadas a públicos-alvo específicos (`campaign_name`, `target_audience_description`).
   - Geração de links e QR Codes com hashes opacas e neutras (sem expor o nome do segmento ao respondente) e controle de exibição de onboarding (`show_onboarding`).
3. **Experiência Conversacional Interativa (Texto e Áudio):**
   - Condução da entrevista por um agente autônomo guiado pelas regras estritas do *The Mom Test* (investigação de fatos passados reais, sem validação hipotética).
   - Suporte híbrido a respostas por texto e áudio gravado no celular (com transcrição automática via Gemini).
   - Encerramento autônomo empático e convite opcional para captura de contato (e-mail/WhatsApp).
4. **Observabilidade e Captura Estruturada de Dados:**
   - Observabilidade em tempo real via Langfuse (tracing de mensagens, latência, custos e tokens por campanha/sessão).
   - Persistência estruturada de sessões, mensagens, transcrições e leads em banco de dados relacional para alimentar futuras análises e sínteses de insights.

## Escopo e limites

### O que está no escopo (V1):
- [x] Landing de onboarding responsiva (mobile-first, 1 tela, botão único de ação, configurável por campanha).
- [x] Interface de chat limpa e amigável com suporte a entrada por texto e gravação de áudio com transcrição.
- [x] Agente conversacional guiado por prompt com regras estritas do *The Mom Test* e persona alinhada à marca Experiê (tom próximo, autêntico, colaborativo e urbano).
- [x] Arquitetura modular para carregar pesquisas (`Researches`) e campanhas ativas via manifesto e Markdowns.
- [x] Identificação e registro de campanha via URL opaca e neutra (código hash).
- [x] Encerramento autônomo da entrevista pelo agente com solicitação opcional de contato (e-mail/telefone).
- [x] Armazenamento relacional de pesquisas, campanhas, sessões, mensagens e contatos.
- [x] Observabilidade integrada via Langfuse para monitoramento em tempo real.

### O que fica explicitamente de fora (Limites da V1):
- [ ] **Voz Sintética de Saída (Text-to-Speech):** O agente responde em texto para permitir leitura dinâmica e economizar banda/latência.
- [ ] **Autenticação e Login para o Respondente:** Acesso zero-friction via link direto.
- [ ] **Painel Administrativo Complexo / Construtor No-Code:** As hipóteses e campanhas serão configuradas via arquivos/código na V1.
- [ ] **Agente de Síntese e Chat sobre os Dados:** O segundo agente (que analisa o compilado de todas as sessões e gera relatórios comparativos) será desenvolvido em uma fase posterior, utilizando os dados gerados por este discovery agent.
