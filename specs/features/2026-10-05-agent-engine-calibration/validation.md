# Validation — Motor do Agente & Calibração (Fase 1)

## Verificações técnicas
- `npm run build` / `npx tsc --noEmit` executa com sucesso sem nenhum erro de tipagem no modo strict.
- Testes automatizados com Vitest cobrem:
  - Validação de manifestos de pesquisa e campanhas com Zod (casos válidos e tratamento de dados ausentes/inválidos).
  - Compilação do template mestre de System Prompt com injeção correta dos 5 Markdowns modulares e controles de pacing.
  - Comportamento das ferramentas `record_goal_progress` e `conclude_interview`.

## Critérios funcionais
- O carregamento da pesquisa `research-problem-validation-v1.json` e campanha `demo-test.json` ocorre sem falhas.
- O System Prompt gerado contém todas as seções (Objetivos, Hipóteses, Contexto, Metodologia, Persona) sem placeholders remanescentes (`{{...}}`).
- O agente responde no tom e identidade de voz Experiê, em português brasileiro coloquial de São Paulo, sem agressividade ou frieza institucional.
- O agente não formula perguntas hipotéticas sobre o futuro ("Você usaria um app para...?") e investiga eventos passados concretos ("Quando foi a última vez que você...?").
- O agente invoca a tool `record_goal_progress` ao coletar dados relevantes e invoca `conclude_interview` ao atingir as metas ou aproximar-se do limite de turnos (`max_turns: 20`).

## Revisão humana
- [x] Diálogo de calibração realizado com sucesso via interface web do Google ADK (`adk web`).
- [x] Conversa soa natural, envolvente e acolhedora, respeitando o ritmo e brevidade.
- [x] Isolamento de metadados da campanha confirmado (nenhum dado vazado no prompt).
- [x] Transição de quebra-gelo para fatos concretos validada e aprovada pelo usuário.
- [x] Escopo da Fase 1 integralmente cumprido.

## Evidências

### 1. Testes Automatizados (`npm test`)
```text
 RUN  v5.0.3 C:/Users/joaoa/projetos/experie/experie-discovery-agent

 Test Files  4 passed (4)
      Tests  12 passed (12)
   Start at  22:34:13
   Duration  1.28s (import 87%, transform 10%, tests 2%, worker 1%)
```
- `tests/schemas.test.ts`: 4 testes aprovados (validações positivas e negativas de Research e Campaign).
- `tests/config-repository.test.ts`: 4 testes aprovados (leitura de manifestos, categorias e arquivos Markdown).
- `tests/prompt-compiler.test.ts`: 2 testes aprovados (ordem estrita das 6 seções, interpolação de pacing e exclusão de dados de campanha).
- `tests/discovery-tools.test.ts`: 2 testes aprovados (`record_goal_progress` e `conclude_interview`).

### 2. Verificação de Tipos e Build (`npm run build`)
```text
> experie-discovery-agent@0.1.0 build
> tsc
```
Concluído com sucesso (código de saída 0), gerando artefatos tipados em `dist/`.

### 3. Exemplo de Execução do Compilador de Prompts (`npx tsx src/index.ts`)
```text
--- Experie Discovery Agent ---
Campanha carregada: Teste Piloto - Calibração Interna (demo-test)

--- Exemplo de System Prompt Compilado (Início) ---
# Seu Papel
Você é um agente conversacional autônomo de Customer Discovery da startup Experie.
Sua missão essencial é conduzir uma entrevista qualitativa e fluida com um potencial usuário para investigar comportamentos reais, hábitos e atritos do cotidiano.
...
```

### 4. Como Executar o Chat Local no Navegador (ADK Web)
1. Crie o arquivo `.env` na raiz (caso ainda não tenha criado) com a sua chave:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   ```
2. Inicie o servidor do Google ADK Web:
   ```bash
   npm run adk:web
   ```
3. Abra a URL exibida no terminal (normalmente `http://localhost:8000`) para conversar diretamente com o agente no navegador.
