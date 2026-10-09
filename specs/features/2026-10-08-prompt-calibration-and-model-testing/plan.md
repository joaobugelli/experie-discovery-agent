# Plan — Refinamento de Prompts, Calibração Conversacional e Benchmark de Modelos

## Arquitetura e Estrutura de Arquivos

### 1. Repositórios e Schemas
- Modificar `src/repositories/config-repository.ts` para incluir as categorias `'dynamics'` e `'roles'` em `MarkdownCategory`.
- Modificar `src/types/schemas.ts` para incluir campos opcionais com fallback `dynamics` e `role` em `ResearchSchema`.
- Atualizar `src/services/prompt-compiler.ts` para compilar os novos módulos e garantir substituição global de turnos.
- Atualizar `src/repositories/supabase-config-repository.ts` com fallback defensivo para `dynamics_ref` e `role_ref`.
- Atualizar `src/services/config-seed.ts` e `scripts/seed-supabase.ts` para suportar semeadura de V1 e V2.

### 2. Arquivos Modulares e Templates
- Extrair `config/dynamics/conversation-dynamics-v1.md` e `config/dynamics/conversation-dynamics-v2.md`.
- Extrair `config/roles/role-discovery-v1.md` e `config/roles/role-discovery-v2.md`.
- Atualizar `config/templates/system-prompt.md` com placeholders dedicados.
- Duplicar os módulos de conteúdo da V1 para a V2 em `config/personas/`, `config/methodologies/`, `config/goals/`, `config/hypotheses/`, `config/contexts/`.
- Criar manifestos `config/researches/research-problem-validation-v2.json` e `config/campaigns/demo-test-v2.json`.

### 3. Banco de Dados
- Criar migração SQL `supabase/migrations/20261008000000_add_dynamics_ref_to_researches.sql`.

### 4. Testes e Validação
- Expandir testes unitários em `tests/prompt-compiler.test.ts`, `tests/config-repository.test.ts`, `tests/config-seed.test.ts`, `tests/schemas.test.ts`.
- Validar suíte de testes com `npm test`.
- Validar build com `npm run build`.
