import { ConfigRepository } from '../repositories/config-repository';
import { Research } from '../types/schemas';

export interface CompilePromptOptions {
  currentTurn?: number;
  maxTurns?: number;
}

export class PromptCompiler {
  constructor(private configRepo: ConfigRepository) {}

  async compile(researchInput: string | Research, options?: CompilePromptOptions): Promise<string> {
    const research =
      typeof researchInput === 'string'
        ? await this.configRepo.getResearch(researchInput)
        : researchInput;

    const currentTurn = options?.currentTurn ?? 1;
    const maxTurns = options?.maxTurns ?? research.max_turns;

    // Carrega o template mestre
    const template = await this.configRepo.getMarkdown('templates', 'system-prompt');

    // Carrega os markdowns modulares da pesquisa
    const [goalsContent, hypothesisContent, contextContent, methodologyContent, personaContent, dynamicsContent, roleContent] =
      await Promise.all([
        this.configRepo.getMarkdown('goals', research.goals),
        this.configRepo.getMarkdown('hypotheses', research.hypothesis),
        this.configRepo.getMarkdown('contexts', research.context),
        this.configRepo.getMarkdown('methodologies', research.methodology),
        this.configRepo.getMarkdown('personas', research.persona),
        this.configRepo.getMarkdown('dynamics', research.dynamics || 'conversation-dynamics-v1'),
        this.configRepo.getMarkdown('roles', research.role || 'role-discovery-v1'),
      ]);

    // Interpolar os conteúdos
    let compiled = template
      .replace('{{role_content}}', roleContent.trim())
      .replace('{{goals_content}}', goalsContent.trim())
      .replace('{{hypothesis_content}}', hypothesisContent.trim())
      .replace('{{context_content}}', contextContent.trim())
      .replace('{{methodology_content}}', methodologyContent.trim())
      .replace('{{persona_content}}', personaContent.trim())
      .replace('{{dynamics_content}}', dynamicsContent.trim())
      .replace(/\{\{current_turn\}\}/g, String(currentTurn))
      .replace(/\{\{max_turns\}\}/g, String(maxTurns));

    // Validação de segurança: garantir que nenhum placeholder {{...}} ficou sem substituição
    const remainingPlaceholders = compiled.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
    if (remainingPlaceholders && remainingPlaceholders.length > 0) {
      throw new Error(
        `O System Prompt compilado contém placeholders não preenchidos: ${remainingPlaceholders.join(', ')}`
      );
    }

    return compiled;
  }
}
