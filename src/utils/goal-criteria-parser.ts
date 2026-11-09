import { SessionGoal } from '../repositories/session-repository';

export interface ParsedGoalCriteria {
  goal_id: string;
  title: string;
  priority: string | null;
  what_to_investigate: string | null;
  completion_criteria: string | null;
  do_not_accept: string | null;
}

export interface GoalEvidenceEntry {
  evidence: string;
  status: string;
  recorded_at?: string;
}

export interface GoalStateItem {
  goal_id: string;
  title: string | null;
  status: 'pending' | 'satisfied' | 'partially_satisfied' | 'failed';
  is_completed: boolean;
  evidence_count: number;
  evidences: GoalEvidenceEntry[];
  criteria: {
    priority: string | null;
    what_to_investigate: string | null;
    completion_criteria: string | null;
    do_not_accept: string | null;
  } | null;
}

export interface GoalsStateSnapshot {
  total_defined_goals: number;
  satisfied_count: number;
  pending_count: number;
  satisfied_goal_ids: string[];
  pending_goal_ids: string[];
  goals: GoalStateItem[];
}

/**
 * Extrai o catálogo de metas e seus critérios de cobertura a partir do arquivo Markdown de metas da pesquisa.
 * Suporta os formatos v1 ("ID da ferramenta", "O que descobrir", "Evidência válida (Fato)"),
 * v2 e v3 ("ID", "Investigar", "Cobertura suficiente" / "Cobertura suficiente com/sem dificuldade").
 * Quando o arquivo de objetivos não utiliza IDs de checklist (ex.: v4 exploratória), retorna `[]`.
 */
export function parseGoalsMarkdown(markdown: string): ParsedGoalCriteria[] {
  if (!markdown || !markdown.trim()) {
    return [];
  }

  const sections = markdown.split(/^##\s+/m).slice(1);
  const parsedGoals: ParsedGoalCriteria[] = [];

  for (const rawSection of sections) {
    const lines = rawSection.split(/\r?\n/);
    const headerLine = (lines[0] ?? '').trim();

    const idMatch = rawSection.match(
      /-\s*\*\*ID(?:\s+da\s+ferramenta)?:\*\*\s*`([^`]+)`/i
    );
    if (!idMatch) {
      continue;
    }

    const goalId = idMatch[1].trim();
    const title = headerLine.replace(/^\d+\.\s*/, '').trim() || goalId;

    const priorityMatch = rawSection.match(/-\s*\*\*Prioridade:\*\*\s*(.+)/i);
    const investigateMatch = rawSection.match(
      /-\s*\*\*(?:O que descobrir|Investigar):\*\*\s*(.+)/i
    );

    // Captura todas as variantes de critério de conclusão ("Evidência válida (Fato)" ou "Cobertura suficiente...")
    const criteriaMatches = Array.from(
      rawSection.matchAll(
        /-\s*\*\*((?:Evidência válida(?:\s*\([^)]*\))?|Cobertura suficiente[^*]*)):\*\*\s*(.+)/gi
      )
    );
    let completionCriteria: string | null = null;
    if (criteriaMatches.length === 1) {
      completionCriteria = criteriaMatches[0][2].trim();
    } else if (criteriaMatches.length > 1) {
      completionCriteria = criteriaMatches
        .map((m) => `${m[1].trim()}: ${m[2].trim()}`)
        .join(' | ');
    }

    const doNotAcceptMatch = rawSection.match(
      /-\s*\*\*Não aceitar como concluído:\*\*\s*(.+)/i
    );

    parsedGoals.push({
      goal_id: goalId,
      title,
      priority: priorityMatch ? priorityMatch[1].trim() : null,
      what_to_investigate: investigateMatch ? investigateMatch[1].trim() : null,
      completion_criteria: completionCriteria,
      do_not_accept: doNotAcceptMatch ? doNotAcceptMatch[1].trim() : null,
    });
  }

  return parsedGoals;
}

/**
 * Constrói um snapshot completo do estado das metas da sessão cruzando as definições da pesquisa
 * com os registros persistidos em `session_goals`.
 * Nota: uma lista de metas vazia (`total_defined_goals === 0`) não significa que os objetivos foram atendidos.
 */
export function buildGoalsStateSnapshot(
  definitions: ParsedGoalCriteria[],
  sessionGoals: SessionGoal[]
): GoalsStateSnapshot {
  const definitionsMap = new Map<string, ParsedGoalCriteria>();
  for (const def of definitions) {
    definitionsMap.set(def.goal_id, def);
  }

  // Agrupa os registros da sessão por goal_id mantendo a ordem de inserção
  const recordsByGoalId = new Map<string, SessionGoal[]>();
  for (const record of sessionGoals) {
    const list = recordsByGoalId.get(record.goal_id) ?? [];
    list.push(record);
    recordsByGoalId.set(record.goal_id, list);
  }

  // Unifica os IDs definidos no markdown + qualquer ID extra que tenha sido registrado na sessão
  const allGoalIds = Array.from(
    new Set([
      ...definitions.map((d) => d.goal_id),
      ...Array.from(recordsByGoalId.keys()),
    ])
  );

  const goals: GoalStateItem[] = allGoalIds.map((goalId) => {
    const def = definitionsMap.get(goalId);
    const records = recordsByGoalId.get(goalId) ?? [];

    const evidences: GoalEvidenceEntry[] = records
      .filter((r) => Boolean(r.evidence))
      .map((r) => ({
        evidence: r.evidence ?? '',
        status: r.status,
        ...(r.recorded_at ? { recorded_at: r.recorded_at } : {}),
      }));

    const hasSatisfied = records.some((r) => r.status === 'satisfied');
    const latestStatus = records.length > 0 ? records[records.length - 1].status : 'pending';
    const effectiveStatus: GoalStateItem['status'] = hasSatisfied ? 'satisfied' : latestStatus;

    return {
      goal_id: goalId,
      title: def?.title ?? null,
      status: effectiveStatus,
      is_completed: effectiveStatus === 'satisfied',
      evidence_count: evidences.length,
      evidences,
      criteria: def
        ? {
            priority: def.priority,
            what_to_investigate: def.what_to_investigate,
            completion_criteria: def.completion_criteria,
            do_not_accept: def.do_not_accept,
          }
        : null,
    };
  });

  const satisfiedGoalIds = goals.filter((g) => g.is_completed).map((g) => g.goal_id);
  const pendingGoalIds = goals.filter((g) => !g.is_completed).map((g) => g.goal_id);

  return {
    total_defined_goals: definitions.length || allGoalIds.length,
    satisfied_count: satisfiedGoalIds.length,
    pending_count: pendingGoalIds.length,
    satisfied_goal_ids: satisfiedGoalIds,
    pending_goal_ids: pendingGoalIds,
    goals,
  };
}

/**
 * Verifica se há metas definidas e se todas foram satisfeitas.
 * Retorna `false` quando a lista de metas definidas é vazia (`total_defined_goals === 0`),
 * garantindo que ausência de metas técnicas nunca seja tratada como cobertura concluída.
 */
export function areAllDefinedGoalsSatisfied(snapshot: GoalsStateSnapshot): boolean {
  return snapshot.total_defined_goals > 0 && snapshot.pending_count === 0;
}

/**
 * Extrai o estado individual de uma meta específica a partir de um snapshot consolidado.
 */
export function getGoalStateFromSnapshot(
  snapshot: GoalsStateSnapshot,
  goalId: string
): GoalStateItem {
  const existing = snapshot.goals.find((g) => g.goal_id === goalId);
  if (existing) {
    return existing;
  }
  return {
    goal_id: goalId,
    title: null,
    status: 'pending',
    is_completed: false,
    evidence_count: 0,
    evidences: [],
    criteria: null,
  };
}
