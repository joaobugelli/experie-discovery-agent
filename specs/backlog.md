# Backlog & Oportunidades — Experiê Discovery Agent

Este documento registra débitos técnicos, ideias de produto, refinamentos de calibração e edge cases identificados durante testes e validações práticas. Seguindo o **Spec-Driven Development (SDD)**, os itens aqui documentados são amadurecidos e posteriormente promovidos para fases do [`specs/roadmap.md`](./roadmap.md).

---

## 1. Calibração do Agente & Prompt Engineering

### [Prompt-001] Concisão Máxima e Tratamento de Provocações/Edge Cases
- **Data de Identificação:** 2026-10-07 (durante testes de chat em tempo real)
- **Status:** Backlog (Prioridade Média/Alta para calibração fina)
- **Contexto:** Durante uma sessão interativa no terminal, o usuário testou o agente com uma provocação comum de respondentes impacientes:  
  > *"o que vc quer saber? me conte tudo de uma vez"*
- **Comportamento Atual:** O agente tentou contornar a situação, mas gerou uma resposta muito longa com 3 parágrafos explicativos justificando a pesquisa antes de fazer a pergunta real, quebrando o ritmo ágil esperado em um chat mobile/WhatsApp.
- **Comportamento Esperado:**
  1. **Concisão Extrema:** As mensagens do agente devem ter no máximo 1 a 2 frases curtas, simulando a dinâmica natural de aplicativos de mensagens.
  2. **Contorno Rápido e Descontraído:** Quando o usuário for direto ou impaciente, o agente deve quebrar o gelo com leveza e fazer a pergunta de fato passado imediatamente, sem justificativas longas (ex: *"Hahaha, justo! Sem enrolação: qual foi a última vez que você saiu para comer fora em SP e como escolheu o lugar?"*).
  3. **Zero "Textão":** Proibir explicitamente explicações meta sobre metodologia ou bastidores do projeto durante a conversa.
- **Arquivos Impactados para Futura Iteração:**
  - `config/personas/experie-brand-voice.md` (diretrizes de ritmo e brevidade);
  - `config/methodologies/metodologia-the-mom-test.md` (regras para contornar atalhos ou perguntas do respondente).

---

## 2. Experiência do Respondente (UX & Mobile)
- *Novos itens de usabilidade mobile identificados durante a Fase 3 serão catalogados aqui.*

---

## 3. Infraestrutura, Dados & Observabilidade
- *Novas ideias de métricas, pipelines ou otimizações analíticas serão catalogadas aqui.*
