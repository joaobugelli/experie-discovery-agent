# Validation — Padronização do Título da Aba (Title Tag)

## Verificações técnicas
- [x] Typecheck e build do Next.js passam sem nenhum erro (`npm run build`).
- [x] Suíte de testes automatizados passa integralmente (`npm test` — 13 arquivos, 49 testes).

## Critérios funcionais
- [x] O metadado `title` raiz em `src/app/layout.tsx` está configurado estritamente como `'experie guide'`.
- [x] Todas as páginas da aplicação herdam o título atualizado na aba do navegador.

## Revisão humana
- [x] Nomenclatura concisa em minúsculas (`experie guide`), padronizada com a identidade da marca e sem slogans extras na aba.

## Evidências
- **Testes automatizados (`npm test`):**
  ```text
  Test Files  13 passed (13)
  Tests       49 passed (49)
  ```
- **Next.js Build (`npm run build`):**
  ```text
  ✓ Compiled successfully in 1041ms
  Finished TypeScript in 693ms ...
  ✓ Generating static pages using 10 workers (8/8) in 1225ms
  ```
