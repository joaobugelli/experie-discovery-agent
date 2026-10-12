# Requirements — Padronização do Título da Aba (Title Tag)

## Objetivo e escopo
Padronizar a tag de título da página (`<title>`) no layout raiz da aplicação para `experie guide`, garantindo consistência com a identidade da marca e nomenclatura visual na aba do navegador.

## Comportamento esperado
- **Título da aba global:** O metadado raiz em `src/app/layout.tsx` passa a definir `title: 'experie guide'`.
- Todas as rotas que herdam o layout raiz (`/`, `/c/[hash]`, etc.) exibem `experie guide` como título da aba no navegador.
- Os demais metadados (`description`, `icons`, `viewport`) permanecem inalterados.

## Restrições e decisões
- Manter a grafia em minúsculas (`experie guide`), em total harmonia com a assinatura textual da marca (`experie`).
- Modificação concentrada em `src/app/layout.tsx`.

## Fora do escopo
- Alterações em títulos dinâmicos por campanha ou pesquisa (definidos internamente nos fluxos de conversa/onboarding).
- Modificações em copies de UI, logos ou rotas de API.
