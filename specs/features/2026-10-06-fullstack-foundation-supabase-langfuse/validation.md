# Validation — Fundação Fullstack, Persistência (Supabase) & Observabilidade (Langfuse)

## Verificações Técnicas

### 1. Build e Checagem Estática de Tipos
- Executar 
pm run build ou 
px tsc --noEmit sem qualquer erro de compilação TypeScript (strict mode ativado).
- Garantir que todos os tipos exportados pelo Supabase e pelo Next.js estão devidamente tipados.

### 2. Testes Automatizados de Regressão e Contratos
- 
pm test deve passar com 100% de sucesso, cobrindo:
  - Validação de ResearchSchema com show_onboarding e onboarding_config.
  - Validação de CampaignSchema sem acoplamento a onboarding.
  - Compilação correta do System Prompt com PromptCompiler.
  - Métodos do SessionRepository (via mocks unitários).

---

## Critérios Funcionais

### 1. Ciclo de Vida da Sessão e Persistência
- Dado um hash_code válido, a criação de uma sessão deve retornar um session_id UUID válido.
- Uma mensagem de usuário enviada deve gerar uma linha em messages com ole: "user".
- A resposta do agente deve gerar uma linha em messages com ole: "assistant", contendo o 	race_id preenchido.
- Se uma campanha inativa for consultada, a API deve rejeitar com código HTTP 404/400.

### 2. Observabilidade no Langfuse
- O trace gerado no Langfuse deve possuir:
  - sessionId idêntico ao session_id da conversa no banco.
  - Metadados contendo campaign_id e esearch_id.
  - Modelo gemini registrado com contagem de tokens de entrada e saída.

---

## Revisão Humana
- O repositório permanece limpo e modular, sem mistura prematura de componentes visuais React/Tailwind.
- As migrations SQL são idempotentes ou seguem o padrão versionado padrão do Supabase CLI.

---

## Evidências
Registrar saídas dos comandos:
1. 
pm test
2. 
px tsc --noEmit
3. Execução do script ponta a ponta scripts/test-chat-endpoint.ts demonstrando o registro no banco e envio do trace.
