import { FunctionTool } from '@google/adk';
import { z } from 'zod';

export interface GoalProgressRecord {
  goalId: string;
  evidenceSummary: string;
  timestamp: string;
}

export interface InterviewConclusion {
  status: 'completed' | 'timed_out';
  summary: string;
  contactPromptShown: boolean;
  timestamp: string;
}

// Armazenamento em memória para controle da sessão e compatibilidade com testes legados
export const sessionGoalRecords: GoalProgressRecord[] = [];
export let sessionConclusion: InterviewConclusion | null = null;

export const recordGoalProgressTool = new FunctionTool({
  name: 'record_goal_progress',
  description:
    'Ferramenta legada de registro de progresso por meta individual (preservada apenas para compatibilidade histórica).',
  parameters: z.object({
    goal_id: z
      .string()
      .describe('Identificador ou tópico da meta investigada.'),
    evidence_summary: z
      .string()
      .describe('Resumo conciso do fato ou comportamento passado concreto relatado pelo entrevistado.'),
  }),
  execute: ({ goal_id, evidence_summary }) => {
    const record: GoalProgressRecord = {
      goalId: goal_id,
      evidenceSummary: evidence_summary,
      timestamp: new Date().toISOString(),
    };
    sessionGoalRecords.push(record);
    console.log(`[Discovery Tool] Meta registrada: [${goal_id}] -> ${evidence_summary}`);
    return {
      status: 'success',
      total_goals_recorded: sessionGoalRecords.length,
      message: `Evidência para a meta '${goal_id}' registrada com sucesso.`,
    };
  },
});

export const concludeInterviewTool = new FunctionTool({
  name: 'conclude_interview',
  description:
    'Conclui a entrevista de Customer Discovery no mesmo turno em que enviar o agradecimento final, em um destes casos: (1) encerramento normal após a pergunta final e o tratamento da resposta (incluindo quando não houver episódio aplicável ou a pessoa não conseguir acrescentar detalhes); (2) pedido explícito da pessoa para parar; ou (3) limite de turnos atingido.',
  parameters: z.object({
    status: z
      .enum(['completed', 'timed_out'])
      .describe(
        'Use "timed_out" quando o limite de turnos determinar o encerramento e "completed" nos demais casos. "completed" representa o fim da sessão, sem afirmar que todas as hipóteses foram validadas ou todos os objetivos foram cobertos.'
      ),
    summary: z
      .string()
      .describe(
        'Síntese fiel e concisa contendo: (1) motivo do encerramento; (2) evidências concretas por episódio; (3) incertezas preservadas como incertezas (nunca transforme "acho que..." em certeza); e (4) pontos pouco explorados e lacunas explícitas (ex.: se a busca no Instagram, a checagem de acessibilidade, os critérios de escolha ou o resultado ficaram pouco explorados). Evite conclusões gerais excessivas como "ausência de dificuldades gerais relatada".'
      ),
    contact_prompt_shown: z
      .boolean()
      .optional()
      .describe('Flag opcional (a interface web exibe o card de contato automaticamente após a conclusão).'),
  }),
  execute: ({ status, summary, contact_prompt_shown }) => {
    sessionConclusion = {
      status,
      summary,
      contactPromptShown: contact_prompt_shown ?? false,
      timestamp: new Date().toISOString(),
    };
    console.log(`[Discovery Tool] Entrevista encerrada (${status}): ${summary}`);
    return {
      status: 'interview_concluded',
      finishStatus: status,
      summary,
      message: 'Entrevista concluída com sucesso. Envie sua mensagem final de despedida e agradecimento.',
    };
  },
});
