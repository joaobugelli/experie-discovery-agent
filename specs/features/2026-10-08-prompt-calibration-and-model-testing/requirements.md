# Requirements — Refinamento de Prompts, Calibração Conversacional e Benchmark de Modelos

## Objetivo e escopo
Esta feature implementa a modularização completa do system prompt do **Experie Discovery Agent**, extraindo a dinâmica conversacional (`dynamics`) e o papel/missão (`roles`) em arquivos Markdown independentes. Além disso, cria a suíte isolada da pesquisa **V2** (`research-problem-validation-v2`), permitindo testes iterativos de novos prompts sem alterar a base histórica da V1, e realiza a avaliação qualitativa de modelos Gemini (confirmando a manutenção do `gemini-3.1-flash-lite`).

---

## Comportamento esperado

### 1. Modularização Total do System Prompt
- Extrair o bloco de **Dinâmica da conversa e Encerramento** para a categoria `'dynamics'`, instanciado em `config/dynamics/conversation-dynamics-v1.md`.
- Extrair o bloco de **Papel e Missão** para a categoria `'roles'`, instanciado em `config/roles/role-discovery-v1.md`.
- O template mestre `config/templates/system-prompt.md` deve conter apenas títulos padronizados e placeholders (`{{role_content}}`, `{{goals_content}}`, `{{hypothesis_content}}`, `{{context_content}}`, `{{methodology_content}}`, `{{persona_content}}`, `{{dynamics_content}}`).
- Substituição em tempo de execução das variáveis de turno `{{current_turn}}` e `{{max_turns}}` em todos os blocos compilados.

### 2. Criação da Suíte de Pesquisa V2
- Criação de manifesto de pesquisa `config/researches/research-problem-validation-v2.json` com apontamento para os arquivos V2.
- Criação de campanha demo `config/campaigns/demo-test-v2.json` vinculada à `research-problem-validation-v2` com hash `demo-test-v2`.
- Disponibilização dos arquivos de conteúdo V2 para customização livre:
  - `config/roles/role-discovery-v2.md`
  - `config/dynamics/conversation-dynamics-v2.md`
  - `config/personas/experie-brand-voice-v2.md`
  - `config/methodologies/metodologia-the-mom-test-v2.md`
  - `config/goals/goals-mvp-v2.md`
  - `config/hypotheses/hypotheses-mvp-v2.md`
  - `config/contexts/context-mvp-v2.md`

### 3. Persistência e Retrocompatibilidade no Supabase
- Atualização do schema relacional via migração `supabase/migrations/20261008000000_add_dynamics_ref_to_researches.sql` com colunas `dynamics_ref` e `role_ref`.
- Fallback seguro no `SupabaseConfigRepository` e schemas Zod assumindo defaults da V1 caso os atributos não existam no banco.
- Atualização do script `scripts/seed-supabase.ts` para semear tanto V1 quanto V2.

### 4. Benchmark e Decisão de Modelo Gemini
- Capacidade de alternar o modelo via variável de ambiente `GEMINI_MODEL` no `.env`.
- Análise comparativa entre modelos Gemini da família Flash e Pro.
- **Decisão:** Manutenção do `gemini-3.1-flash-lite` por oferecer latência instantânea e melhor custo-benefício em interface conversacional mobile.
