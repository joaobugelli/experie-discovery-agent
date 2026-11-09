import { beforeEach, describe, expect, it } from 'vitest';
import { createDiscoveryAgent } from '../src/agent.js';
import {
  concludeInterviewTool,
  recordGoalProgressTool,
  sessionConclusion,
  sessionGoalRecords,
} from '../src/tools/discovery-tools.js';
import {
  DEFAULT_FINAL_QUESTION,
  resolveInterviewClosingState,
} from '../src/utils/interview-closing-guard.js';

describe('Discovery Tools & Interview Closing Guard', () => {
  beforeEach(() => {
    sessionGoalRecords.length = 0;
  });

  it('deve expor apenas conclude_interview ao agente e não expor record_goal_progress', async () => {
    const agent = await createDiscoveryAgent({ researchId: 'research-problem-validation-v4' });
    const toolNames = (agent.tools ?? []).map((t: any) => t.name);

    expect(toolNames).toEqual(['conclude_interview']);
    expect(toolNames).not.toContain('record_goal_progress');
  });

  it('deve preservar record_goal_progress apenas para compatibilidade legada', async () => {
    const result = await (recordGoalProgressTool as any).execute({
      goal_id: 'processo-escolha',
      evidence_summary: 'O respondente relatou que sempre pesquisa no Instagram antes de ir a um bistrô.',
    });

    expect(result.status).toBe('success');
    expect(result.total_goals_recorded).toBe(1);
    expect(sessionGoalRecords.length).toBe(1);
    expect(sessionGoalRecords[0].goalId).toBe('processo-escolha');
  });

  it('deve suportar conclude_interview em encerramento normal, pedido para parar e limite de turnos preservando o summary completo', async () => {
    // 1. Encerramento normal após pergunta final
    const normalSummary =
      'Motivo: suficiência dos episódios. Evidências: saída presencial ao Braca no sábado com amigos. Pontos pouco explorados: não investigou dicas salvas.';
    const normalResult = await (concludeInterviewTool as any).execute({
      status: 'completed',
      summary: normalSummary,
      contact_prompt_shown: true,
    });

    expect(normalResult.status).toBe('interview_concluded');
    expect(normalResult.finishStatus).toBe('completed');
    expect(normalResult.summary).toBe(normalSummary);
    expect(sessionConclusion?.status).toBe('completed');
    expect(sessionConclusion?.summary).toBe(normalSummary);

    // 2. Pedido explícito da pessoa para parar
    const stopSummary =
      'Motivo: pedido explícito da pessoa para encerrar no turno 5. Evidências: sai pouco e pediu pizza pelo app na quinta-feira. Lacunas: critérios de descarte e indicações salvas não explorados.';
    const stopResult = await (concludeInterviewTool as any).execute({
      status: 'completed',
      summary: stopSummary,
    });

    expect(stopResult.finishStatus).toBe('completed');
    expect(stopResult.summary).toBe(stopSummary);

    // 3. Limite de turnos atingido (timed_out)
    const timeoutSummary =
      'Motivo: limite de 30 turnos atingido. Evidências: dois episódios de saída presencial explorados. Lacunas: compartilhamento de avaliações ficou em aberto.';
    const timeoutResult = await (concludeInterviewTool as any).execute({
      status: 'timed_out',
      summary: timeoutSummary,
    });

    expect(timeoutResult.finishStatus).toBe('timed_out');
    expect(timeoutResult.summary).toBe(timeoutSummary);
    expect(sessionConclusion?.status).toBe('timed_out');
  });

  it('deve impedir que o agente pule a pergunta final se tentar agradecer/encerrar precocemente sem pedido para parar', () => {
    const historyWithoutFinalQuestion = [
      { role: 'assistant' as const, content: 'Como foi a experiência lá?' },
      { role: 'user' as const, content: 'Foi OK, pratos pequenos, talvez não voltaria sem o benefício.' },
    ];

    const state = resolveInterviewClosingState({
      conversationHistory: historyWithoutFinalQuestion,
      userMessage: 'Foi OK, pratos pequenos, talvez não voltaria sem o benefício.',
      agentResponse:
        'Muito obrigado pelo papo e por compartilhar suas experiências com a gente! Tudo isso vai ajudar muito a construir o experie guide.',
      toolCalledConclude: false,
      currentTurn: 10,
      maxTurns: 30,
    });

    expect(state.interviewConcluded).toBe(false);
    expect(state.closureSource).toBe('converted_to_final_question');
    expect(state.agentResponse).toBe(DEFAULT_FINAL_QUESTION);
  });

  it('deve garantir is_completed: true quando o agente envia o agradecimento final após a pergunta final mesmo se esquecer de chamar a tool', () => {
    const historyWithFinalQuestion = [
      {
        role: 'assistant' as const,
        content:
          'Pra fechar nosso papo: pensando no seu jeito de aproveitar a cidade e escolher onde ir, tem mais algum detalhe ou dificuldade que a gente não chegou a falar?',
      },
      { role: 'user' as const, content: 'Não, acho que é só isso mesmo.' },
    ];

    const state = resolveInterviewClosingState({
      conversationHistory: historyWithFinalQuestion,
      userMessage: 'Não, acho que é só isso mesmo.',
      agentResponse:
        'Muito obrigado pelo papo e por compartilhar suas experiências com a gente! Tudo isso vai ajudar muito a construir o experie guide.',
      toolCalledConclude: false,
      currentTurn: 14,
      maxTurns: 30,
    });

    expect(state.interviewConcluded).toBe(true);
    expect(state.finishStatus).toBe('completed');
    expect(state.closureSource).toBe('farewell_text_fallback');
    expect(state.summary).toContain('encerramento após resposta à pergunta final');
  });

  it('deve permitir encerramento imediato quando a pessoa pede explicitamente para parar ou atinge max_turns', () => {
    const stopState = resolveInterviewClosingState({
      conversationHistory: [{ role: 'assistant', content: 'Onde você foi comer?' }],
      userMessage: 'Preciso ir agora, podemos encerrar por aqui?',
      agentResponse: 'Sem problemas! Muito obrigado pelo seu tempo e por compartilhar com a gente.',
      toolCalledConclude: false,
      currentTurn: 4,
      maxTurns: 30,
    });

    expect(stopState.interviewConcluded).toBe(true);
    expect(stopState.finishStatus).toBe('completed');

    const timeoutState = resolveInterviewClosingState({
      conversationHistory: [{ role: 'assistant', content: 'Onde você foi comer?' }],
      userMessage: 'Fui no restaurante italiano.',
      agentResponse: 'E o que você achou de lá?',
      toolCalledConclude: false,
      currentTurn: 30,
      maxTurns: 30,
    });

    expect(timeoutState.interviewConcluded).toBe(true);
    expect(timeoutState.finishStatus).toBe('timed_out');
    expect(timeoutState.agentResponse).not.toContain('?');
  });

  it('deve sanitizar vazamentos acidentais de chamadas de tool na fala do agente', async () => {
    const { sanitizeAgentResponse } = await import('../src/utils/sanitize-response');

    const leakedText =
      'Entendi, acaba virando um "cemitério de dicas", né?\n\n' +
      '`record_goal_progress`(goal_id="organizacao-indicacoes", evidence_summary="O usuário anota dicas em um bloco de notas.")\n\n' +
      'O que você sente que falta na hora de escolher um lugar novo?';

    const cleaned = sanitizeAgentResponse(leakedText);

    expect(cleaned).not.toContain('record_goal_progress');
    expect(cleaned).not.toContain('organizacao-indicacoes');
    expect(cleaned).toContain('Entendi, acaba virando um "cemitério de dicas", né?');
    expect(cleaned).toContain('O que você sente que falta na hora de escolher um lugar novo?');
  });
});
