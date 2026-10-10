import { describe, expect, it } from 'vitest';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import { ChatService } from '../src/services/chat-service.js';
import { PromptCompiler } from '../src/services/prompt-compiler.js';
import { InMemorySessionRepository } from '../src/repositories/in-memory-session-repository.js';

describe('ChatService Orchestrator', () => {
  it('deve inicializar sessão e processar primeiro turno a partir de hash_code', async () => {
    const configRepo = new LocalFileConfigRepository();
    const sessionRepo = new InMemorySessionRepository();
    const promptCompiler = new PromptCompiler(configRepo);

    const chatService = new ChatService({
      configRepo,
      sessionRepo,
      promptCompiler,
    });

    const result = await chatService.processTurn({
      hash_code: 'demo-test',
      message: 'Olá, costumo sair com frequência em São Paulo aos finais de semana.',
    });

    expect(result.session_id).toBeDefined();
    expect(result.turn_number).toBe(1);
    expect(result.system_prompt).toContain('The Mom Test');
    expect(result.system_prompt).toContain('Experie');

    // Valida se a mensagem do usuário foi gravada
    const messages = await sessionRepo.getMessages(result.session_id);
    expect(messages).toHaveLength(1);
    expect(messages[0].content).toBe('Olá, costumo sair com frequência em São Paulo aos finais de semana.');
    expect(messages[0].role).toBe('user');

    // Processa segundo turno usando o mesmo session_id
    const turn2 = await chatService.processTurn({
      session_id: result.session_id,
      message: 'Semana passada fui a uma pizzaria em Pinheiros que um amigo indicou.',
    });

    expect(turn2.session_id).toBe(result.session_id);
    expect(turn2.turn_number).toBe(2);

    const messagesTurn2 = await sessionRepo.getMessages(result.session_id);
    expect(messagesTurn2).toHaveLength(2);
  });

  it('deve falhar se for informada uma campanha inexistente', async () => {
    const configRepo = new LocalFileConfigRepository();
    const sessionRepo = new InMemorySessionRepository();
    const promptCompiler = new PromptCompiler(configRepo);

    const chatService = new ChatService({
      configRepo,
      sessionRepo,
      promptCompiler,
    });

    await expect(
      chatService.processTurn({
        hash_code: 'campanha-que-nao-existe',
        message: 'Oi',
      })
    ).rejects.toThrow();
  });

  it('deve inicializar sessão e processar turno usando a hash de produção k8m2p9x4', async () => {
    const configRepo = new LocalFileConfigRepository();
    const sessionRepo = new InMemorySessionRepository();
    const promptCompiler = new PromptCompiler(configRepo);

    const chatService = new ChatService({
      configRepo,
      sessionRepo,
      promptCompiler,
    });

    const result = await chatService.processTurn({
      hash_code: 'k8m2p9x4',
      message: 'Costumo sair aos sábados com amigos para conhecer bares no centro.',
    });

    expect(result.session_id).toBeDefined();
    expect(result.turn_number).toBe(1);
    expect(result.system_prompt).toContain('The Mom Test');

    const session = await sessionRepo.getSession(result.session_id);
    expect(session?.research_id).toBe('research-problem-validation-v2');
  });

  it('deve lançar erro se a sessão já estiver com status completed', async () => {
    const configRepo = new LocalFileConfigRepository();
    const sessionRepo = new InMemorySessionRepository();
    const promptCompiler = new PromptCompiler(configRepo);

    const chatService = new ChatService({
      configRepo,
      sessionRepo,
      promptCompiler,
    });

    const created = await sessionRepo.createSession({
      research_id: 'research-problem-validation-v2',
    });
    await sessionRepo.updateSessionStatus(created.session_id, 'completed');

    await expect(
      chatService.processTurn({
        session_id: created.session_id,
        message: 'Ainda estou falando!',
      })
    ).rejects.toThrow('Esta sessão de entrevista já foi concluída.');
  });
});