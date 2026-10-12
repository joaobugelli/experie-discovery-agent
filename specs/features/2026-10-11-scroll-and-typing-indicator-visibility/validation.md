# Validation — Ajuste de Scroll e Visibilidade do Indicador de Loading/Digitando

## Verificações técnicas
- [ ] Checagem de tipos sem erros (`npm run typecheck`).
- [ ] Linter sem advertências ou erros (`npm run lint`).
- [ ] Testes automatizados passando (`npm run test`).
- [ ] Build de produção gerado com sucesso (`npm run build`).

## Critérios funcionais
- [ ] **Visibilidade do indicador de digitação:** Ao enviar qualquer mensagem, o indicador de 3 pontos animados surge completamente visível, acima da barra de input, sem ficar cortado ou oculto.
- [ ] **Sem necessidade de scroll manual:** O usuário não precisa dar scroll para cima/baixo para visualizar o indicador ou a última mensagem enviada.
- [ ] **Comportamento no mobile:** No fechamento do teclado móvel (após envio), a viewport se reajusta e o indicador continua visível e posicionado adequadamente.
- [ ] **Chegada da resposta:** Ao chegar a resposta da API, o final da resposta é posicionado visivelmente, permitindo leitura natural sem cortes.
- [ ] **Sem regressão no textarea:** Textarea com múltiplas linhas ou gravação de áudio continuam funcionando sem afetar a estabilidade do chat.

## Revisão humana
- [ ] Teste em dispositivo móvel real ou emulador com teclado virtual ativado.
- [ ] Respiro visual consistente entre a última mensagem/loading e o footer.

## Evidências
*(Serão preenchidas após a execução dos testes e verificações de tela)*
