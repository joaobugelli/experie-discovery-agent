# Validation — Melhorias e Correções na UX, UI e Conteúdo

## Verificações técnicas
- [ ] Compilação de produção (`npm run build`) concluída com sucesso sem erros de tipagem TypeScript ou de bundle.
- [ ] Ausência de warnings ou lints impeditivos.
- [ ] Requisições para `/api/leads` validadas com sucesso gravando no Supabase com `consent: true`.

## Critérios funcionais
- [ ] **Prompt sem contato:** O agente encerra o bate-papo agradecendo pela conversa e insights sobre rolês/experiências pela cidade, sem perguntar WhatsApp ou e-mail na resposta textual.
- [ ] **Auto-foco:** Após enviar uma mensagem e receber a resposta do agente, o campo de digitação recupera o foco sem necessidade de clique manual.
- [ ] **Card de Contato (`InterviewCompletedCard`):**
  - O checkbox de opt-in inicia desmarcado.
  - O botão "Enviar" inicia com estilo desativado (cinza) e não permite clique.
  - Ao digitar o contato e marcar o checkbox, o botão torna-se branco com texto preto.
  - O envio dispara gravação correta e exibe feedback de sucesso.
- [ ] **Tela de Conclusão Prévia (`AlreadyCompletedScreen`):**
  - Exibe o header `experie guide` em Urbanist.
  - Texto e botão com fundo branco e texto preto renderizam perfeitamente.
- [ ] **Home Institucional (`/`):**
  - Acessos diretos exibem a apresentação do Experie em São Paulo com layout harmonioso.
  - Acessos com query param `/?c=[hash]` continuam redirecionando transparentemente para `/c/[hash]`.

## Revisão humana
- [ ] Avaliação visual em viewport mobile (375px a 430px) e desktop.
- [ ] Validação do tom de voz e ausência de acentuação na marca Experie.

## Evidências
*(Serão preenchidas durante a execução dos testes e validação final)*
