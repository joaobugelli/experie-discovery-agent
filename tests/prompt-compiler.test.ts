import { describe, expect, it } from 'vitest';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import { PromptCompiler } from '../src/services/prompt-compiler.js';

describe('PromptCompiler', () => {
  const repo = new LocalFileConfigRepository();
  const compiler = new PromptCompiler(repo);

  it('deve compilar o System Prompt com todos os 5 Markdowns e ordem exata', async () => {
    const prompt = await compiler.compile('research-problem-validation-v1', { currentTurn: 1 });

    // 1. Verificar ordem das seções
    const idxRole = prompt.indexOf('# Seu Papel');
    const idxGoals = prompt.indexOf('# 1. Objetivos do Discovery');
    const idxHypothesis = prompt.indexOf('# 2. Hipóteses para Serem Investigadas');
    const idxContext = prompt.indexOf('# 3. Contexto');
    const idxMethodology = prompt.indexOf('# 4. Metodologia de pesquisa');
    const idxPersona = prompt.indexOf('# 5. Identidade e Tom de Voz');
    const idxPacing = prompt.indexOf('# 6. Dinâmica da conversa e Encerramento');

    expect(idxRole).toBeGreaterThan(-1);
    expect(idxGoals).toBeGreaterThan(idxRole);
    expect(idxHypothesis).toBeGreaterThan(idxGoals);
    expect(idxContext).toBeGreaterThan(idxHypothesis);
    expect(idxMethodology).toBeGreaterThan(idxContext);
    expect(idxPersona).toBeGreaterThan(idxMethodology);
    expect(idxPacing).toBeGreaterThan(idxPersona);

    // 2. Verificar que não há placeholders pendentes
    expect(prompt).not.toMatch(/\{\{([a-zA-Z0-9_]+)\}\}/);

    // 3. Verificar interpolação do pacing
    expect(prompt).toContain('Turno atual: 1 de no máximo 20.');

    // 4. Garantir que dados de campanha NÃO entraram no prompt
    expect(prompt).not.toContain('target_audience_description');
    expect(prompt).not.toContain('Moradores de São Paulo, faixa de 25 a 40 anos');
    expect(prompt).not.toContain('demo-test');
  });

  it('deve permitir atualizar dinamicamente o turno atual (pacing)', async () => {
    const promptTurn5 = await compiler.compile('research-problem-validation-v1', { currentTurn: 5 });
    expect(promptTurn5).toContain('Turno atual: 5 de no máximo 20.');
  });

  it('deve compilar o System Prompt da pesquisa v2 com sucesso', async () => {
    const promptV2 = await compiler.compile('research-problem-validation-v2', { currentTurn: 2 });
    expect(promptV2).toContain('# 6. Dinâmica da conversa e Encerramento');
    expect(promptV2).toContain('# Seu Papel');
    expect(promptV2).not.toMatch(/\{\{([a-zA-Z0-9_]+)\}\}/);
  });

  it('deve compilar o System Prompt da pesquisa v3 com sucesso', async () => {
    const promptV3 = await compiler.compile('research-problem-validation-v3', { currentTurn: 1 });
    expect(promptV3).toContain('# 6. Dinâmica da conversa e Encerramento');
    expect(promptV3).toContain('# Seu Papel');
    expect(promptV3).toContain('Turno atual: 1 de no máximo 30.');
    expect(promptV3).not.toMatch(/\{\{([a-zA-Z0-9_]+)\}\}/);
  });

  it('deve compilar o System Prompt da pesquisa v4 com aprofundamento antes do resultado, sem perguntas duplas e com fechamento em 2 etapas', async () => {
    const promptV4Turn1 = await compiler.compile('research-problem-validation-v4', { currentTurn: 1 });
    expect(promptV4Turn1).toContain('Turno atual: 1 de no máximo 30.');
    expect(promptV4Turn1).toContain('## Núcleo de evidências de cada episódio explorado');
    expect(promptV4Turn1).toContain('## Os 4 Pilares de Profundidade entre Episódios');
    expect(promptV4Turn1).toContain('O que caracteriza profundidade (não pare no raso)');
    expect(promptV4Turn1).toContain('Quando avançar e quando NÃO encerrar (Auto-Auditoria de Profundidade)');
    expect(promptV4Turn1).toContain('O que vocês olharam no Instagram para decidir ir?');
    expect(promptV4Turn1).toContain('Como vocês confirmaram que o lugar tinha acesso para sua avó?');
    expect(promptV4Turn1).toContain('Como o benefício entrou na decisão de vocês naquele dia?');
    expect(promptV4Turn1).toContain('O que fez você achar que a experiência foi só OK?');
    expect(promptV4Turn1).toContain('Como foi pra você ir nesse lugar que ela escolheu?');
    expect(promptV4Turn1).toContain('Priorize a escolha do lugar, não a escolha do prato');
    expect(promptV4Turn1).toContain('Pra começar, me conta o que você costuma fazer pela cidade quando tem tempo livre.');
    expect(promptV4Turn1).toContain('Nesta dinâmica, não utilize `record_goal_progress` como checklist.');
    expect(promptV4Turn1).toContain('conclude_interview');
    expect(promptV4Turn1).not.toMatch(/\{\{([a-zA-Z0-9_]+)\}\}/);

    const promptV4Turn28 = await compiler.compile('research-problem-validation-v4', {
      currentTurn: 28,
      maxTurns: 30,
    });
    expect(promptV4Turn28).toContain('Turno atual: 28 de no máximo 30.');
    expect(promptV4Turn28).toContain('quando faltarem duas interações para `30`');
    expect(promptV4Turn28).toContain('O turno atual atingiu `30`');
  });
});
