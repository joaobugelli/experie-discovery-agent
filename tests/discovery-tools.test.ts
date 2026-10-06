import { beforeEach, describe, expect, it } from 'vitest';
import {
  concludeInterviewTool,
  recordGoalProgressTool,
  sessionConclusion,
  sessionGoalRecords,
} from '../src/tools/discovery-tools.js';

describe('Discovery Tools', () => {
  beforeEach(() => {
    sessionGoalRecords.length = 0;
  });

  it('deve registrar evidência de meta com sucesso via record_goal_progress', async () => {
    // Invocação direta da função execute da tool
    const result = await (recordGoalProgressTool as any).execute({
      goal_id: 'processo-escolha',
      evidence_summary: 'O respondente relatou que sempre pesquisa no Instagram antes de ir a um bistrô.',
    });

    expect(result.status).toBe('success');
    expect(result.total_goals_recorded).toBe(1);
    expect(sessionGoalRecords.length).toBe(1);
    expect(sessionGoalRecords[0].goalId).toBe('processo-escolha');
  });

  it('deve registrar o encerramento da entrevista via conclude_interview', async () => {
    const result = await (concludeInterviewTool as any).execute({
      status: 'completed',
      summary: 'Respondente sai 2x por mês, tem medo de fila e conta alta, repete lugares por conforto.',
      contact_prompt_shown: true,
    });

    expect(result.status).toBe('interview_concluded');
    expect(sessionConclusion?.status).toBe('completed');
    expect(sessionConclusion?.contactPromptShown).toBe(true);
  });
});
