# Validation — Rastreamento de Disparo de Tools e Padronização de Traces no Langfuse

## Verificações técnicas
- [x] Checagem de tipos sem erros (`npm run typecheck` — 0 erros).
- [x] Testes automatizados passando (`npm run test` — 13/13 arquivos, 52/52 testes passando).
- [x] Build de produção gerado com sucesso (`npm run build` — Next.js 16.4.0 Turbopack OK).

## Critérios funcionais
- [x] **Nome do trace padronizado:** Os traces de turno são criados com o nome fixo `interview-turn`, mantendo `turn_number` nos metadados.
- [x] **Observations filhas de tools nativas:** Quando a LLM aciona `record_goal_progress` ou `conclude_interview`, uma observation filha do tipo `tool` (`asType: 'tool'`) é criada dentro do trace do turno com `input`, `output` e `metadata.source = 'native_tool_call'`.
- [x] **Observations filhas de fallback de texto:** Quando `extractAndRecordMissedGoals` intercepta uma meta emitida como texto, uma observation filha do tipo `tool` é criada com `metadata.source = 'text_fallback'`.
- [x] **Preenchimento de `metadata.tools_called`:** O span principal do turno recebe em `metadata.tools_called` a lista consolidada de tools acionadas no turno.

## Revisão humana
- [x] Verificar no painel do Langfuse que o trace aparece como `interview-turn`, contém as observations aninhadas do tipo `tool` com seus respectivos inputs/outputs e exibe `tools_called` nos metadados do turno (validado pelo usuário).

## Evidências
- `npm run typecheck`: Compilação TypeScript strict concluída sem erros.
- `npm run test`: 13 suítes e 52 testes unitários aprovados em ~2.1s, incluindo os novos testes em `tests/telemetry-service.test.ts` validando o nome `interview-turn`, a criação das observations filhas com `{ asType: 'tool' }` e a consolidação de `tools_called` no `endTurnTrace`.
- `npm run build`: Build de produção Next.js concluído em ~3.7s sem avisos ou erros.
