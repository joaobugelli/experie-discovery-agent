# Plan — Fonte Family: Inter

## Grupo 1 — Configuração de Fontes e Tema Global
1. Importar `Inter` de `next/font/google` em `src/app/layout.tsx` configurando a variável `--font-inter`.
2. Manter a importação de `Urbanist` com a variável `--font-urbanist` em `src/app/layout.tsx` para uso exclusivo do logotipo.
3. Injetar ambas as variáveis CSS na tag `html` em `src/app/layout.tsx`.
4. Atualizar `src/app/globals.css` para configurar a família `sans` padrão com `var(--font-inter)` no `@theme` e na regra base de `body`, mantendo `.font-urbanist` apontando para `var(--font-urbanist)`.

## Grupo 2 — Calibração de Pesos Tipográficos nos Componentes
1. **Home (`src/app/page.tsx` e `src/app/components/HomeLeadCapture.tsx`):**
   - Ajustar títulos (`h1`, `h2`, `h3`) para a referência de peso (`font-medium` / `font-semibold`).
   - Ajustar parágrafos e textos auxiliares para `font-normal` (400).
   - Garantir que o logo do topo mantenha `font-urbanist`.
2. **Onboarding & Status (`src/app/c/[hash]/components/OnboardingScreen.tsx`, `AlreadyCompletedScreen.tsx` e `src/app/c/[hash]/page.tsx`):**
   - Ajustar títulos e parágrafos mantendo a harmonia visual.
   - Manter o logo com `font-urbanist`.
3. **Chat & Encerramento (`src/app/c/[hash]/components/ChatContainer.tsx` e `InterviewCompletedCard.tsx`):**
   - Ajustar balões de mensagens, títulos de cards e avisos para usar Inter com pesos calibrados (parágrafos em `font-normal`).
   - Preservar o logo `experie` com `font-urbanist` no header do chat.

## Grupo 3 — Verificação Técnica e Validação Visual
1. Executar os critérios de `validation.md` (typecheck e build do Next.js).
2. Subir o ambiente local e inspecionar visualmente as páginas (`/`, `/c/[hash]`, `/preview`).
3. Validar junto ao usuário a harmonia visual dos pesos e se ajustes finos são necessários antes da aceitação e merge.
