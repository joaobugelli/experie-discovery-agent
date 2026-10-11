# Requirements — Fonte Family: Inter

## Objetivo e escopo
Adotar a família tipográfica **Inter** (Google Fonts) como fonte padrão de toda a aplicação (body, componentes, textos, botões e formulários), substituindo a fonte Urbanist na tipografia global. A fonte **Urbanist** deve ser estritamente preservada e aplicada de forma isolada e exclusiva no logotipo textual da marca (*"experie"*). 

Ajustar e calibrar os pesos tipográficos (*font-weight*) nas interfaces, usando como referência `font-weight: 500` (`font-medium` no Tailwind) para títulos e `font-weight: 400` (`font-normal` no Tailwind) para parágrafos e textos corridos, preservando a legibilidade e contraste de botões e ações de UI, com validação visual posterior.

## Comportamento esperado
- **Tipografia Padrão Global (Inter):**
  - Carregamento da fonte `Inter` via `next/font/google` com subsets `latin` e variável CSS `--font-inter`.
  - Configuração no `@theme` e `body` de `globals.css` para aplicar `Inter` como fonte `sans` primária em toda a aplicação.
- **Identidade do Logotipo (Urbanist mantida):**
  - A fonte `Urbanist` permanece carregada e configurada sob a classe `.font-urbanist`.
  - Todos os elementos de logotipo (*"experie"*) no header da Home, Onboarding, Chat e Telas de Status mantêm a classe `font-urbanist`.
- **Hierarquia de Pesos Tipográficos:**
  - **Títulos (`h1`, `h2`, `h3`):** Referência de peso 500 (`font-medium` do Tailwind), avaliando visualmente onde `font-semibold` ainda for necessário para hierarquia clara.
  - **Parágrafos e textos informativos:** Referência de peso 400 (`font-normal` do Tailwind) para leitura confortável e sem peso excessivo.
  - **Botões, badges e tags interativas:** Manter pesos que garantam contraste e clicabilidade legível (`font-medium` ou `font-semibold`).
- **Tamanhos e Layout:**
  - Os tamanhos de fonte (`text-sm`, `text-base`, `text-lg`, `text-xl`, etc.) e espaçamentos permanecem mantidos a priori.

## Restrições e decisões
- **O logo NÃO deve migrar:** A fonte Urbanist deve continuar ativa e vinculada unicamente ao logotipo `"experie"`.
- **Next.js Font Optimization:** Usar `next/font/google` para importar `Inter` e `Urbanist` sem chamadas externas em runtime, aproveitando preloading e self-hosting automático do Next.js.
- **Classes Tailwind:** Utilizar classes nativas de peso do Tailwind CSS (`font-normal`, `font-medium`, `font-semibold`) em vez de estilos inline arbitrários.
- **Compatibilidade:** Suporte completo em browsers mobile (iOS Safari, Android Chrome) e desktop, garantindo `-webkit-font-smoothing: antialiased`.

## Fora do escopo
- Alterações em paleta de cores, layout estrutural de containers ou novos componentes.
- Modificações em contratos de API (`/api/chat`, `/api/leads`, `/api/transcribe`) ou banco de dados.
- Alteração nos textos e copies aprovados na Fase 7.
