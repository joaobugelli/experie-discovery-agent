# Validation — Fonte Family: Inter

## Verificações técnicas
- [x] Checagem de tipos TypeScript (`npm run typecheck` ou `npx tsc --noEmit`) passa sem erros.
- [x] Build de produção do Next.js (`npm run build`) conclui com sucesso, carregando `Inter` e `Urbanist` via `next/font/google`.
- [x] Suíte de testes automatizados (`npm test`) com 12 arquivos e 43 testes passando sem falhas.

## Critérios funcionais
- [x] A fonte padrão aplicada em todo o `body` e nós de texto da aplicação é **Inter** (via `var(--font-inter)` no `@theme` e na regra base de `body`).
- [x] O logotipo *"experie"* preserva a fonte **Urbanist** (`.font-urbanist`) no header de todas as telas (Home, Onboarding, Chat, Already Completed).
- [x] Títulos principais (`h1`, `h2`, `h3`) utilizam os pesos calibrados (`font-medium` / 500).
- [x] Parágrafos e textos informativos utilizam peso regular (`font-normal` / 400).
- [x] Botões e componentes interativos mantêm contraste e hierarquia adequados (`font-medium` / `font-semibold`).

## Revisão humana
- [x] Inspeção visual da Home (`/`) em desktop e mobile: títulos, descrições dos pilares e formulário de lead.
- [x] Inspeção visual do Onboarding e do Chat (`/c/k8m2p9x4` ou `/preview`): balões de conversa do usuário e do agente, header, input de mensagem e card de conclusão.
- [x] Confirmação com o usuário sobre a adequação visual dos pesos e tamanhos antes do merge (Aprovado).

## Evidências
- **Typecheck:** `tsc --noEmit` executado com código 0 (sem erros).
- **Next.js Build:** `next build` compilou 8 páginas estáticas e rotas dinâmicas em 2.3s sem avisos.
- **Vitest:** 12 arquivos de teste e 43 testes aprovados (100% pass).
