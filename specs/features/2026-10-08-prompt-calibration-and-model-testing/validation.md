# Validation — Refinamento de Prompts, Calibração Conversacional e Benchmark de Modelos

## Critérios de Aceite e Verificação

### 1. Testes Automatizados (Vitest)
- [x] `tests/prompt-compiler.test.ts`: Validação de compilação da V1 e V2 com todos os placeholders e substituição de turnos.
- [x] `tests/config-repository.test.ts`: Leitura e parsing de todas as categorias (`roles`, `dynamics`, `goals`, `hypotheses`, `contexts`, `methodologies`, `personas`).
- [x] `tests/config-seed.test.ts`: Geração correta dos payloads de seed com `dynamics_ref` e `role_ref`.
- [x] `tests/schemas.test.ts`: Validação e defaults de `role` e `dynamics` no schema Zod.
- [x] Execução de 26/26 testes unitários com 100% de sucesso.

### 2. Build e Tipagem
- [x] Execução de `npm run build` com TypeScript estrito sem erros.

### 3. Validação Conversacional e Modelos
- [x] Teste interativo em ambiente local (`/c/demo-test-v2`) com prompts customizados.
- [x] Testes comparativos de modelos no Gemini (`gemini-3.1-flash-lite` vs outros).
- [x] Confirmação da escolha do `gemini-3.1-flash-lite` como modelo operacional padrão.
