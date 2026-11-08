import { describe, expect, it } from 'vitest';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import {
  areAllDefinedGoalsSatisfied,
  buildGoalsStateSnapshot,
  getGoalStateFromSnapshot,
  parseGoalsMarkdown,
} from '../src/utils/goal-criteria-parser.js';

describe('goal-criteria-parser', () => {
  const sampleV1Markdown = `
## 1. Entender motivações e ocasiões
- **ID da ferramenta:** \`motivacoes-e-ocasioes\`
- **O que descobrir:** O que levou a pessoa a sair para comer na última ocasião.
- **Evidência válida (Fato):** Saber a ocasião real recente, companhia e expectativa prática.
- **Não aceitar como concluído:** Respostas genéricas como "gosto de comer bem".

## 2. Mapear a decisão de sair
- **ID da ferramenta:** \`decisao-de-sair\`
- **O que descobrir:** Como o programa surgiu e restrições.
- **Evidência válida (Fato):** Saber o gatilho da saída e restrições.
`;

  const sampleV3Markdown = `
## 6. Avaliações e compartilhamento

- **ID:** \`avaliacoes-e-compartilhamento\`
- **Prioridade:** complementar.
- **Investigar:** ações após uma visita e motivos de contribuição quando houve.
- **Cobertura suficiente:** comportamento, canal e motivo quando compartilhou; ausência explícita de contribuição também é válida.

## 7. Problemas e importância prática

- **ID:** \`problemas-prioritarios\`
- **Investigar:** desfecho e, havendo dificuldade, ocorrência, consequência, recorrência e forma de lidar.
- **Cobertura suficiente com dificuldade:** episódio e consequência compreendidos; recorrência e contorno esclarecidos quando aplicáveis.
- **Cobertura suficiente sem dificuldade:** desfecho e ausência de dificuldade relatada naquele episódio.
`;

  it('deve extrair metas e critérios do formato v1', () => {
    const parsed = parseGoalsMarkdown(sampleV1Markdown);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toEqual({
      goal_id: 'motivacoes-e-ocasioes',
      title: 'Entender motivações e ocasiões',
      priority: null,
      what_to_investigate: 'O que levou a pessoa a sair para comer na última ocasião.',
      completion_criteria: 'Saber a ocasião real recente, companhia e expectativa prática.',
      do_not_accept: 'Respostas genéricas como "gosto de comer bem".',
    });
  });

  it('deve extrair metas e critérios múltiplos do formato v2/v3', () => {
    const parsed = parseGoalsMarkdown(sampleV3Markdown);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].goal_id).toBe('avaliacoes-e-compartilhamento');
    expect(parsed[0].priority).toBe('complementar.');
    expect(parsed[1].goal_id).toBe('problemas-prioritarios');
    expect(parsed[1].completion_criteria).toContain('Cobertura suficiente com dificuldade:');
    expect(parsed[1].completion_criteria).toContain('Cobertura suficiente sem dificuldade:');
  });

  it('deve construir snapshots antes e depois da atualização de uma meta (compatibilidade histórica)', () => {
    const defs = parseGoalsMarkdown(sampleV1Markdown);

    const beforeSnapshot = buildGoalsStateSnapshot(defs, []);
    expect(beforeSnapshot.total_defined_goals).toBe(2);
    expect(beforeSnapshot.satisfied_count).toBe(0);
    expect(beforeSnapshot.pending_goal_ids).toEqual(['motivacoes-e-ocasioes', 'decisao-de-sair']);
    expect(areAllDefinedGoalsSatisfied(beforeSnapshot)).toBe(false);

    const goalBefore = getGoalStateFromSnapshot(beforeSnapshot, 'motivacoes-e-ocasioes');
    expect(goalBefore.status).toBe('pending');
    expect(goalBefore.is_completed).toBe(false);
    expect(goalBefore.evidence_count).toBe(0);

    const afterSnapshot = buildGoalsStateSnapshot(defs, [
      {
        session_id: 'sess-1',
        goal_id: 'motivacoes-e-ocasioes',
        status: 'satisfied',
        evidence: 'Jantar de aniversário com a esposa na sexta passada.',
        recorded_at: '2026-10-18T00:00:00.000Z',
      },
    ]);

    expect(afterSnapshot.satisfied_count).toBe(1);
    expect(afterSnapshot.satisfied_goal_ids).toEqual(['motivacoes-e-ocasioes']);
    expect(afterSnapshot.pending_goal_ids).toEqual(['decisao-de-sair']);
    expect(areAllDefinedGoalsSatisfied(afterSnapshot)).toBe(false);

    const goalAfter = getGoalStateFromSnapshot(afterSnapshot, 'motivacoes-e-ocasioes');
    expect(goalAfter.status).toBe('satisfied');
    expect(goalAfter.is_completed).toBe(true);
    expect(goalAfter.evidence_count).toBe(1);
    expect(goalAfter.evidences[0].evidence).toBe(
      'Jantar de aniversário com a esposa na sexta passada.'
    );
    expect(goalAfter.criteria?.completion_criteria).toBe(
      'Saber a ocasião real recente, companhia e expectativa prática.'
    );
  });

  it('não deve considerar objetivos atendidos quando a lista de metas é vazia (goals-mvp-v4.md)', async () => {
    const repo = new LocalFileConfigRepository();
    const goalsV4Markdown = await repo.getMarkdown('goals', 'goals-mvp-v4');
    const defs = parseGoalsMarkdown(goalsV4Markdown);

    expect(defs).toEqual([]);

    const emptySnapshot = buildGoalsStateSnapshot(defs, []);
    expect(emptySnapshot.total_defined_goals).toBe(0);
    expect(emptySnapshot.satisfied_count).toBe(0);
    expect(emptySnapshot.pending_count).toBe(0);
    expect(areAllDefinedGoalsSatisfied(emptySnapshot)).toBe(false);
  });
});
