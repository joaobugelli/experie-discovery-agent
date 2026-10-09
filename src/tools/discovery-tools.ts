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

// Armazenamento em memória para controle da sessão de calibração
export const sessionGoalRecords: GoalProgressRecord[] = [];
export let sessionConclusion: InterviewConclusion | null = null;

export const recordGoalProgressTool = new FunctionTool({
  name: 'record_goal_progress',
  description:
    'Registra evidências concretas de comportamentos passados obtidas para uma meta de discovery. Invoque esta ferramenta sempre que o entrevistado relatar um fato ou hábito real relevante.',
  parameters: z.object({
    goal_id: z
      .string()
      .describe('Identificador ou tópico da meta investigada (ex: frequencia-restaurantes, processo-escolha, frustracoes-anteriores).'),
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
      message: `Evidência para a meta '${goal_id}' registrada com sucesso. Continue investigando as demais metas ou encerre se tiver dados suficientes.`,
    };
  },
});

export const concludeInterviewTool = new FunctionTool({
  name: 'conclude_interview',
  description:
    'Conclui a entrevista de Customer Discovery quando as metas investigativas forem satisfatoriamente cobertas com fatos concretos ou quando o limite de turnos for atingido. Apresente na fala final um agradecimento cordial e sincero pelos insights.',
  parameters: z.object({
    status: z
      .enum(['completed', 'timed_out'])
      .describe('Status do encerramento: "completed" se metas foram cumpridas, ou "timed_out" se atingiu limite de turnos.'),
    summary: z
      .string()
      .describe('Síntese concisa das principais descobertas, comportamentos e dores identificadas na conversa.'),
    contact_prompt_shown: z
      .boolean()
      .optional()
      .describe('Flag legada opcional (a interface web gerencia a captura de contato de forma dedicada).'),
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
      summary,
      message: 'Entrevista concluída com sucesso. Envie sua mensagem final de despedida e agradecimento.',
    };
  },
});
