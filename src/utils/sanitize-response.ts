/**
 * Remove qualquer vazamento textual acidental de chamadas de tools (como `record_goal_progress(...)` ou `conclude_interview(...)`)
 * da mensagem final visível para o usuário.
 */
export function sanitizeAgentResponse(text: string): string {
  if (!text) return '';
  return text
    // Remove invocações de tools com ou sem backticks (ex: `record_goal_progress`(...), record_goal_progress(...), `record_goal_progress(...)`)
    .replace(/`?record_goal_progress`?\s*\([\s\S]*?\)`?/gi, '')
    .replace(/`?conclude_interview`?\s*\([\s\S]*?\)`?/gi, '')
    // Limpa quebras de linha excessivas remanescentes
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
