export const DEFAULT_FINAL_QUESTION =
  'Pra fechar nosso papo: pensando no seu jeito de aproveitar a cidade e escolher onde ir, tem mais algum detalhe ou dificuldade que a gente não chegou a falar?';

export const DEFAULT_FAREWELL_MESSAGE =
  'Muito obrigado pelo papo e por compartilhar suas experiências com a gente! Tudo isso vai ajudar muito a construir o experie guide.';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ResolveInterviewClosingInput {
  conversationHistory: ConversationMessage[];
  userMessage: string;
  agentResponse: string;
  toolCalledConclude: boolean;
  requestedFinishStatus?: 'completed' | 'timed_out';
  requestedSummary?: string;
  currentTurn: number;
  maxTurns: number;
}

export interface ResolveInterviewClosingResult {
  interviewConcluded: boolean;
  finishStatus: 'completed' | 'timed_out';
  agentResponse: string;
  summary: string;
  closureSource: 'none' | 'native_tool_call' | 'farewell_text_fallback' | 'turn_limit' | 'converted_to_final_question';
}

/**
 * Verifica se alguma mensagem anterior do assistente já fez a pergunta final prevista na dinâmica.
 */
export function hasAskedFinalQuestion(history: ConversationMessage[]): boolean {
  return history.some(
    (m) =>
      m.role === 'assistant' &&
      /(detalhe ou dificuldade que a gente n[aã]o chegou a falar|pra fechar nosso papo.*escolher onde ir|mais alguma coisa.*n[aã]o perguntei|algo importante que eu n[aã]o perguntei|deveria ter perguntado|mais alguma coisa que gostaria de compartilhar)/i.test(
        m.content
      )
  );
}

/**
 * Verifica se o usuário pediu explicitamente para parar/encerrar a conversa
 * ou informou que não sai nem pede comida (caso sem episódio aplicável).
 */
export function isExplicitStopOrNoEpisode(
  userMessage: string,
  history: ConversationMessage[]
): boolean {
  const stopPattern =
    /\b(quero parar|pode parar|pode encerrar|encerrar a conversa|vamos encerrar|preciso ir|preciso sair|terminar por aqui|chega por hoje|n[aã]o quero continuar|encerrar por aqui)\b/i;

  if (stopPattern.test(userMessage)) {
    return true;
  }

  // Se a conversa já investigou saída e pedido em casa e a pessoa não faz nenhum dos dois
  const allUserText = [...history.filter((m) => m.role === 'user').map((m) => m.content), userMessage].join(' ');
  const neitherOutNorDelivery =
    /\b(nunca saio|n[aã]o saio pra comer)\b/i.test(allUserText) &&
    /\b(nunca pe[cç]o|n[aã]o pe[cç]o comida|tamb[eé]m n[aã]o pe[cç]o)\b/i.test(allUserText);

  return neitherOutNorDelivery;
}

/**
 * Detecta se a resposta do assistente é uma despedida/agradecimento final sem nova pergunta.
 */
export function isFarewellResponse(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.includes('?')) {
    return false;
  }

  return /(muito obrigad[oa]|obrigad[oa] pelo papo|obrigad[oa] por compartilhar|valeu pelo papo|ajudar muito a construir o experie|ajudar na constru[cç][aã]o do experie|agrade[cç]o por compartilhar)/i.test(
    trimmed
  );
}

/**
 * Resolve de forma determinística o estado de fechamento do turno:
 * 1. Se o modelo tentar agradecer/encerrar ANTES de ter feito a pergunta final obrigatória
 *    (e sem pedido explícito para parar nem limite de turnos atingido), converte a fala
 *    na pergunta final prevista e mantém `interviewConcluded = false`.
 * 2. Se a pergunta final já foi feita (ou houve pedido para parar) e o modelo enviou o
 *    agradecimento final esquecendo de chamar `conclude_interview`, força `interviewConcluded = true`
 *    para nunca deixar o usuário preso em um agradecimento com `is_completed: false`.
 * 3. Se o limite de turnos (`currentTurn >= maxTurns`) foi atingido, garante encerramento com `timed_out`.
 */
export function resolveInterviewClosingState(
  input: ResolveInterviewClosingInput
): ResolveInterviewClosingResult {
  const {
    conversationHistory,
    userMessage,
    agentResponse,
    toolCalledConclude,
    requestedFinishStatus,
    requestedSummary,
    currentTurn,
    maxTurns,
  } = input;

  const isTurnLimitReached = currentTurn >= maxTurns;
  const finalQuestionAlreadyAsked = hasAskedFinalQuestion(conversationHistory);
  const explicitStop = isExplicitStopOrNoEpisode(userMessage, conversationHistory);
  const farewellDetected = isFarewellResponse(agentResponse);

  // Caso 1: Limite de turnos atingido
  if (isTurnLimitReached) {
    const resolvedResponse =
      agentResponse.trim() && !agentResponse.includes('?')
        ? agentResponse.trim()
        : DEFAULT_FAREWELL_MESSAGE;
    const summary =
      requestedSummary?.trim() ||
      `Motivo do encerramento: limite de ${maxTurns} turnos atingido (timed_out). Lacunas: encerramento determinado pelo teto de interações da sessão.`;

    return {
      interviewConcluded: true,
      finishStatus: 'timed_out',
      agentResponse: resolvedResponse,
      summary,
      closureSource: toolCalledConclude ? 'native_tool_call' : 'turn_limit',
    };
  }

  // Caso 2: O modelo tentou encerrar (via tool ou via mensagem de despedida sem pergunta),
  // mas ainda NÃO fez a pergunta final obrigatória e o usuário NÃO pediu para parar.
  if ((toolCalledConclude || farewellDetected) && !finalQuestionAlreadyAsked && !explicitStop) {
    return {
      interviewConcluded: false,
      finishStatus: 'completed',
      agentResponse: DEFAULT_FINAL_QUESTION,
      summary: '',
      closureSource: 'converted_to_final_question',
    };
  }

  // Caso 3: O modelo chamou conclude_interview legitimamente (após pergunta final ou pedido para parar)
  if (toolCalledConclude) {
    const resolvedResponse = agentResponse.trim() || DEFAULT_FAREWELL_MESSAGE;
    const summary =
      requestedSummary?.trim() ||
      (explicitStop
        ? 'Motivo do encerramento: interrupção a pedido da pessoa.'
        : 'Motivo do encerramento: conclusão após pergunta final.');

    return {
      interviewConcluded: true,
      finishStatus: requestedFinishStatus === 'timed_out' ? 'timed_out' : 'completed',
      agentResponse: resolvedResponse,
      summary,
      closureSource: 'native_tool_call',
    };
  }

  // Caso 4: A pergunta final já foi feita (ou o usuário pediu para parar) e o modelo enviou
  // o agradecimento final, mas esqueceu de chamar a tool `conclude_interview`.
  if (farewellDetected && (finalQuestionAlreadyAsked || explicitStop)) {
    const summary = explicitStop
      ? 'Motivo do encerramento: pedido explícito da pessoa para encerrar. Nota: fechamento sincronizado a partir da mensagem final de despedida (sem chamada nativa da tool).'
      : 'Motivo do encerramento: encerramento após resposta à pergunta final. Nota: fechamento sincronizado a partir da mensagem final de despedida (sem chamada nativa da tool).';

    return {
      interviewConcluded: true,
      finishStatus: 'completed',
      agentResponse: agentResponse.trim(),
      summary,
      closureSource: 'farewell_text_fallback',
    };
  }

  // Caso 5: Turno normal em andamento
  return {
    interviewConcluded: false,
    finishStatus: 'completed',
    agentResponse: agentResponse.trim() || 'Onde você foi comer nessa ocasião?',
    summary: '',
    closureSource: 'none',
  };
}
