# Validation — Fonte Family: Inter

## Verificações técnicas
- [ ] Checagem de tipos TypeScript (`npm run typecheck` ou `npx tsc --noEmit`) passa sem erros.
- [ ] Build de produção do Next.js (`npm run build`) conclui com sucesso, carregando `Inter` e `Urbanist` via `next/font/google`.

## Critérios funcionais
- [ ] A fonte padrão aplicada em todo o `body` e nós de texto da aplicação é **Inter**.
- [ ] O logotipo *"experie"* preserva a fonte **Urbanist** (`.font-urbanist`) no header de todas as telas (Home, Onboarding, Chat, Completed).
- [ ] Títulos principais (`h1`, `h2`, `h3`) utilizam os pesos definidos (`font-medium` / `font-semibold`), garantindo boa legibilidade.
- [ ] Parágrafos e textos informativos utilizam peso regular (`font-normal`, peso 400).
- [ ] Botões e componentes interativos mantêm contraste e hierarquia adequados.

## Revisão humana
- [ ] Inspeção visual da Home (`/`) em desktop e mobile: títulos, descrições dos pilares e formulário de lead.
- [ ] Inspeção visual do Onboarding e do Chat (`/c/k8m2p9x4` ou `/preview`): balões de conversa do usuário e do agente, header, input de mensagem e card de conclusão.
- [ ] Confirmação com o usuário sobre a adequação visual dos pesos e tamanhos antes do merge.

## Evidências
Registrar saídas dos comandos de validação e feedback da revisão visual antes do merge.
