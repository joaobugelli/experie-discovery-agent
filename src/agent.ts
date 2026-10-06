import { Gemini, LlmAgent } from '@google/adk';
import dotenv from 'dotenv';
import { LocalFileConfigRepository } from './repositories/config-repository.js';
import { CompilePromptOptions, PromptCompiler } from './services/prompt-compiler.js';
import { concludeInterviewTool, recordGoalProgressTool } from './tools/discovery-tools.js';

dotenv.config();

export function getGeminiApiKey(): string | undefined {
  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY;

  if (!rawKey) return undefined;

  // Limpa eventuais aspas ou espaços ao redor da chave
  return rawKey.replace(/^['"]|['"]$/g, '').trim();
}

export interface CreateDiscoveryAgentParams {
  researchId?: string;
  options?: CompilePromptOptions;
  model?: string;
}

export async function createDiscoveryAgent(params?: CreateDiscoveryAgentParams): Promise<LlmAgent> {
  const researchId = params?.researchId ?? 'research-problem-validation-v1';
  const modelName = params?.model ?? process.env.GEMINI_MODEL ?? 'gemini-3.1-flash-lite';
  const apiKey = getGeminiApiKey();

  const configRepo = new LocalFileConfigRepository();
  const compiler = new PromptCompiler(configRepo);
  const compiledPrompt = await compiler.compile(researchId, params?.options);

  const model = new Gemini({
    model: modelName,
    apiKey,
  });

  return new LlmAgent({
    name: 'experie_discovery_agent',
    model,
    description:
      'Agente conversacional autônomo de Customer Discovery para o Experie, calibrado na metodologia The Mom Test.',
    instruction: compiledPrompt,
    tools: [recordGoalProgressTool, concludeInterviewTool],
  });
}

// Inicialização síncrona do rootAgent para integração direta com a CLI do ADK
const configRepo = new LocalFileConfigRepository();
const compiler = new PromptCompiler(configRepo);
const initialPrompt = await compiler.compile('research-problem-validation-v1');
const apiKey = getGeminiApiKey();

const rootModel = new Gemini({
  model: process.env.GEMINI_MODEL ?? 'gemini-3.1-flash-lite',
  apiKey,
});

export const rootAgent = new LlmAgent({
  name: 'experie_discovery_agent',
  model: rootModel,
  description:
    'Agente conversacional autônomo de Customer Discovery para o Experie, calibrado na metodologia The Mom Test.',
  instruction: initialPrompt,
  tools: [recordGoalProgressTool, concludeInterviewTool],
});
