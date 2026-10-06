---
name: feature-spec
description: >-
  Especifica novas funcionalidades a partir de specs/roadmap.md antes da implementação.
  Cria a branch git da feature, entrevista o usuário sobre requisitos, plano e validação,
  e gera os arquivos requirements.md, plan.md e validation.md dentro de specs/features/YYYY-MM-DD-feature-name/.
---

# Feature Spec Skill

Esta skill guia o processo de especificação de funcionalidades seguindo o **Feature Development Loop** e os princípios de **Spec-Driven Development**.

```text
Selecionar fase → criar branch → especificar → implementar
    → validar → corrigir e revalidar → aceitar → integrar
```

---

## Processo Passo a Passo

### 1. Descoberta e Contexto (Fresh Context)
1. Abra e leia [`specs/roadmap.md`](../../specs/roadmap.md) para identificar a próxima fase ou tarefa pendente.
2. Consulte [`specs/mission.md`](../../specs/mission.md) e [`specs/tech-stack.md`](../../specs/tech-stack.md) para garantir total alinhamento com a visão do produto, restrições de arquitetura e decisões de engenharia.
3. Defina o identificador da feature no formato: `YYYY-MM-DD-feature-name` (usando a data atual e o nome em kebab-case).

### 2. Criação da Branch Git
Crie e mude para a branch de trabalho da feature:
```bash
git checkout -b feature/YYYY-MM-DD-feature-name
```
*(Se o git não estiver inicializado ou com commit inicial pendente, faça o commit inicial antes de ramificar).*

### 3. Entrevista de Alinhamento com o Usuário
Antes de escrever os arquivos da spec, formule perguntas objetivas para o usuário, agrupadas em 3 blocos:
- **Plano:** Qual a abordagem técnica sugerida? Existem dependências ou tarefas que precisam vir primeiro?
- **Requisitos:** Qual é o objetivo central? Quais são os comportamentos esperados essenciais? Quais casos de borda ou exceções devem ser tratados? O que fica explicitamente **fora do escopo**?
- **Validação:** Quais critérios automatizados (testes/build/lint) devem passar? Como será a validação funcional e a revisão humana antes do merge?

Aguarde as respostas do usuário e esclareça qualquer decisão ambígua antes de prosseguir.

### 4. Geração dos Arquivos de Especificação
Crie o diretório correspondente dentro de `specs/features/`:
`specs/features/YYYY-MM-DD-feature-name/` contendo exatamente 3 arquivos:

#### A. `requirements.md`
```markdown
# Requirements — [Nome da Feature]

## Objetivo e escopo
[Descrição concisa do que estamos construindo e o problema resolvido]

## Comportamento esperado
- [Comportamento 1: causa e efeito esperado]
- [Comportamento 2: fluxos principais e tratamentos]
- [Comportamento 3: comportamento sob erro ou exceção]

## Restrições e decisões
- [Decisões técnicas e arquiteturais alinhadas a tech-stack.md]
- [Contratos de dados ou interfaces]

## Fora do escopo
- [O que NÃO será implementado nesta feature]
```

#### B. `plan.md`
```markdown
# Plan — [Nome da Feature]

## Grupo 1 — [Fundação / Contratos / Estrutura]
1. [Tarefa 1]
2. [Tarefa 2]

## Grupo 2 — [Implementação do Comportamento Central]
1. [Tarefa 1]
2. [Tarefa 2]

## Grupo 3 — [Interface / Integração]
1. [Tarefa 1]
2. [Tarefa 2]

## Grupo 4 — [Verificação e Evidências]
1. Executar os critérios de validation.md.
2. Corrigir falhas e registrar evidências para revisão e merge.
```

#### C. `validation.md`
```markdown
# Validation — [Nome da Feature]

## Verificações técnicas
- Build, lint e checagem de tipos passam sem erros.
- Testes automatizados cobrem as regras críticas.

## Critérios funcionais
- [Critério 1: Comportamento verificável]
- [Critério 2: Casos de erro tratados]

## Revisão humana
- [Critério de usabilidade / visual / mobile]
- O resultado corresponde estritamente ao escopo acordado.

## Evidências
Registrar verificações executadas, saídas de comandos e validações antes do merge.
```

### 5. Atualização do Roadmap
Atualize [`specs/roadmap.md`](../../specs/roadmap.md) para apontar o link da nova especificação gerada, marcando o início da fase.
