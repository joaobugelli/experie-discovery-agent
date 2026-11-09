import 'dotenv/config';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { DISCOVERY_TOOL_SCHEMAS, ToolExecutionRecord } from '../src/services/telemetry-service.js';

interface CliOptions {
  sessionId?: string;
  traceId?: string;
  limit: number;
  outputFile?: string;
}

const V2_OBSERVATION_FIELDS = 'core,basic,time,io,model,usage,metadata';

function parseCliArgs(argv: string[]): CliOptions {
  const options: CliOptions = { limit: 20 };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === '--session' || arg === '-s') && argv[i + 1]) {
      options.sessionId = argv[++i];
    } else if ((arg === '--trace' || arg === '-t') && argv[i + 1]) {
      options.traceId = argv[++i];
    } else if ((arg === '--limit' || arg === '-l') && argv[i + 1]) {
      options.limit = Number(argv[++i]) || 20;
    } else if ((arg === '--output' || arg === '-o') && argv[i + 1]) {
      options.outputFile = argv[++i];
    } else if (!arg.startsWith('-') && !options.sessionId) {
      options.sessionId = arg;
    }
  }

  return options;
}

async function fetchLangfuseApi<T>(
  baseUrl: string,
  authHeader: string,
  endpointPath: string,
  params?: Record<string, string | number | undefined>
): Promise<T> {
  const url = new URL(endpointPath, baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: authHeader,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '');
    throw new Error(`Langfuse API (${res.status} ${res.statusText}) em ${url.pathname}: ${bodyText}`);
  }

  return (await res.json()) as T;
}

function normalizeChildObservationToToolExecution(
  obs: Record<string, any>,
  fallbackSessionId: string | null,
  fallbackTurnNumber: number,
  fallbackSequenceOrder: number
): ToolExecutionRecord {
  const meta = (obs.metadata as Record<string, any>) || {};
  const toolName = (obs.name as string) || (meta.tool_name as string) || 'unknown_tool';
  const startedAt =
    (meta.started_at as string) ||
    (obs.startTime as string) ||
    new Date().toISOString();
  const endedAt =
    (meta.ended_at as string) ||
    (obs.endTime as string) ||
    startedAt;
  const durationMs =
    typeof meta.duration_ms === 'number'
      ? meta.duration_ms
      : Math.max(0, new Date(endedAt).getTime() - new Date(startedAt).getTime());

  const turnNumber =
    typeof meta.turn_number === 'number'
      ? meta.turn_number
      : Number(meta.turn_number ?? fallbackTurnNumber) || fallbackTurnNumber;

  const sequenceOrder =
    typeof meta.sequence_order === 'number'
      ? meta.sequence_order
      : Number(meta.sequence_order ?? fallbackSequenceOrder) || fallbackSequenceOrder;

  const level = (obs.level as string) || 'DEFAULT';
  const executionStatus =
    (meta.execution_status as 'success' | 'error' | 'rejected') ||
    (level === 'ERROR' ? 'error' : 'success');

  return {
    call_id:
      (meta.call_id as string) ||
      `${obs.traceId ?? 'trace'}:turn-${turnNumber}:tool-${sequenceOrder}`,
    observation_id: (obs.id as string) || null,
    session_id:
      (obs.sessionId as string) ||
      (meta.session_id as string) ||
      fallbackSessionId ||
      'unknown-session',
    trace_id: (obs.traceId as string) || 'unknown-trace',
    turn_number: turnNumber,
    sequence_order: sequenceOrder,
    tool_name: toolName,
    tool_schema: meta.tool_schema ?? DISCOVERY_TOOL_SCHEMAS[toolName] ?? null,
    source: meta.source === 'text_fallback' ? 'text_fallback' : 'native_tool_call',
    started_at: startedAt,
    ended_at: endedAt,
    duration_ms: durationMs,
    execution_status: executionStatus,
    error_message: (meta.error_message as string) ?? null,
    rejection_reason: (meta.rejection_reason as string) ?? null,
    input_arguments: obs.input ?? null,
    output_result: obs.output ?? null,
    ...(meta.goal_progress_details ? { goal_progress_details: meta.goal_progress_details } : {}),
    ...(meta.conclusion_details ? { conclusion_details: meta.conclusion_details } : {}),
  };
}

function tryParseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return value;
}

export function buildExportTurnEntry(
  traceOrRoot: Record<string, any>,
  observations: Array<Record<string, any>>
) {
  const traceMeta = (traceOrRoot.metadata as Record<string, any>) || {};

  // Localiza o span raiz do turno (ex: interview-turn)
  const rootSpan =
    observations.find((o) => o.isRootObservation === true && o.type === 'SPAN') ??
    observations.find((o) => String(o.name ?? '').startsWith('interview-turn')) ??
    observations.find((o) => !o.parentObservationId && o.type === 'SPAN') ??
    traceOrRoot;

  const rootSpanMeta = (rootSpan?.metadata as Record<string, any>) || {};
  const mergedMeta = { ...traceMeta, ...rootSpanMeta };

  const turnNumber =
    Number(
      mergedMeta.current_turn ??
        mergedMeta.turn_number ??
        mergedMeta['attributes.turn_number'] ??
        0
    ) || 0;

  const sessionId =
    (rootSpan?.sessionId as string) ||
    (traceOrRoot.sessionId as string) ||
    (mergedMeta.session_id as string) ||
    null;

  const traceId =
    (rootSpan?.traceId as string) ||
    (traceOrRoot.traceId as string) ||
    (traceOrRoot.id as string) ||
    'unknown-trace';

  // Coleta observations filhas do tipo TOOL (ou com nome de tool conhecida)
  const toolObservations = observations
    .filter(
      (o) =>
        o.type === 'TOOL' ||
        o.name === 'record_goal_progress' ||
        o.name === 'conclude_interview'
    )
    .sort((a, b) => {
      const seqA = Number(a.metadata?.sequence_order ?? 0);
      const seqB = Number(b.metadata?.sequence_order ?? 0);
      if (seqA && seqB && seqA !== seqB) return seqA - seqB;
      return new Date(a.startTime ?? 0).getTime() - new Date(b.startTime ?? 0).getTime();
    });

  const parsedRootInput = tryParseJson(rootSpan?.input ?? traceOrRoot.input ?? null);
  const parsedRootOutput = tryParseJson(rootSpan?.output ?? traceOrRoot.output ?? null) as
    | Record<string, any>
    | null;

  // Combina registros ricos já salvos em metadata.tool_executions com as observations filhas
  const embeddedExecutions: ToolExecutionRecord[] = Array.isArray(mergedMeta.tool_executions)
    ? mergedMeta.tool_executions
    : Array.isArray(parsedRootOutput?.tool_executions)
      ? parsedRootOutput.tool_executions
      : [];

  let toolExecutions: ToolExecutionRecord[] = [];
  if (embeddedExecutions.length > 0) {
    toolExecutions = embeddedExecutions.map((exec, idx) => {
      const matchingObs =
        toolObservations.find((o) => o.id === exec.observation_id) ?? toolObservations[idx];
      return {
        ...exec,
        observation_id: exec.observation_id ?? (matchingObs?.id as string | undefined) ?? null,
        input_arguments: tryParseJson(exec.input_arguments),
        output_result: tryParseJson(exec.output_result),
      };
    });
  } else if (toolObservations.length > 0) {
    toolExecutions = toolObservations.map((obs, idx) => {
      const normalized = normalizeChildObservationToToolExecution(
        obs,
        sessionId,
        turnNumber,
        idx + 1
      );
      return {
        ...normalized,
        input_arguments: tryParseJson(normalized.input_arguments),
        output_result: tryParseJson(normalized.output_result),
      };
    });
  }

  const toolsCalled = Array.isArray(mergedMeta.tools_called)
    ? mergedMeta.tools_called
    : toolExecutions.map((t) => t.tool_name);

  // Mantém turn.output enxuto (sem repetir tool_executions que já está no nível do turno)
  let cleanTurnOutput: unknown = parsedRootOutput;
  if (
    parsedRootOutput &&
    typeof parsedRootOutput === 'object' &&
    !Array.isArray(parsedRootOutput) &&
    'tool_executions' in parsedRootOutput
  ) {
    const { tool_executions: _omitted, ...restOutput } = parsedRootOutput;
    cleanTurnOutput = restOutput;
  }

  return {
    trace_id: traceId,
    root_observation_id: (rootSpan?.id as string) || null,
    trace_name: (rootSpan?.name as string) || (traceOrRoot.name as string) || 'interview-turn',
    session_id: sessionId,
    turn_number: turnNumber,
    research_id:
      (mergedMeta.research_id as string) ||
      (mergedMeta['attributes.research_id'] as string) ||
      null,
    campaign_id:
      (mergedMeta.campaign_id as string) ||
      (mergedMeta['attributes.campaign_id'] as string) ||
      null,
    start_time: (rootSpan?.startTime as string) || (traceOrRoot.timestamp as string) || null,
    end_time: (rootSpan?.endTime as string) || null,
    latency_seconds: typeof rootSpan?.latency === 'number' ? rootSpan.latency : null,
    input: parsedRootInput,
    output: cleanTurnOutput,
    model: (mergedMeta.model as string) || null,
    tokens: mergedMeta.tokens ?? null,
    tools_called: toolsCalled,
    tool_calls_count: toolExecutions.length,
    goals_state_initial: mergedMeta.goals_state_initial ?? null,
    goals_state_final: mergedMeta.goals_state_final ?? null,
    tool_executions: toolExecutions,
    child_observations_raw: toolObservations.map((o) => ({
      observation_id: o.id,
      parent_observation_id: o.parentObservationId ?? null,
      trace_id: o.traceId,
      type: o.type,
      name: o.name,
      start_time: o.startTime ?? null,
      end_time: o.endTime ?? null,
      latency_seconds: typeof o.latency === 'number' ? o.latency : null,
      level: o.level ?? 'DEFAULT',
      status_message: o.statusMessage ?? null,
      input: tryParseJson(o.input ?? null),
      output: tryParseJson(o.output ?? null),
      metadata: o.metadata ?? {},
    })),
  };
}

async function main() {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;
  const baseUrl = process.env.LANGFUSE_BASE_URL || 'https://us.cloud.langfuse.com';

  if (!publicKey || !secretKey) {
    console.error('❌ Erro: LANGFUSE_PUBLIC_KEY e LANGFUSE_SECRET_KEY precisam estar configurados no .env');
    process.exit(1);
  }

  const options = parseCliArgs(process.argv.slice(2));
  const authHeader = `Basic ${Buffer.from(`${publicKey}:${secretKey}`).toString('base64')}`;

  const traceIdsToFetch: string[] = [];

  if (options.traceId) {
    traceIdsToFetch.push(options.traceId);
  } else {
    const initialObsResponse = await fetchLangfuseApi<{ data: Array<Record<string, any>> }>(
      baseUrl,
      authHeader,
      '/api/public/v2/observations',
      {
        sessionId: options.sessionId,
        fields: 'core,basic,time',
        limit: options.limit,
      }
    );

    const uniqueTraceIds = Array.from(
      new Set(
        (initialObsResponse.data ?? [])
          .map((o) => o.traceId as string)
          .filter(Boolean)
      )
    );
    traceIdsToFetch.push(...uniqueTraceIds);
  }

  const turns = [];
  for (const traceId of traceIdsToFetch) {
    const obsResponse = await fetchLangfuseApi<{ data: Array<Record<string, any>> }>(
      baseUrl,
      authHeader,
      '/api/public/v2/observations',
      {
        traceId,
        fields: V2_OBSERVATION_FIELDS,
        limit: 100,
      }
    );
    const observations = obsResponse.data ?? [];
    if (observations.length > 0) {
      turns.push(buildExportTurnEntry({ traceId }, observations));
    }
  }

  // Ordena por turn_number crescente (ou start_time quando turn_number empatar)
  turns.sort((a, b) => {
    if (a.session_id === b.session_id && a.turn_number !== b.turn_number) {
      return a.turn_number - b.turn_number;
    }
    return new Date(a.start_time ?? 0).getTime() - new Date(b.start_time ?? 0).getTime();
  });

  const exportPayload = {
    exported_at: new Date().toISOString(),
    filters: {
      session_id: options.sessionId ?? null,
      trace_id: options.traceId ?? null,
      limit: options.limit,
    },
    tool_schemas: DISCOVERY_TOOL_SCHEMAS,
    total_turns_exported: turns.length,
    total_tool_executions: turns.reduce((acc, t) => acc + t.tool_executions.length, 0),
    turns,
  };

  const jsonString = JSON.stringify(exportPayload, null, 2);

  const defaultDir = path.resolve(process.cwd(), 'exports', 'langfuse');
  await fs.mkdir(defaultDir, { recursive: true });

  let resolvedPath: string;
  if (options.outputFile) {
    // Se passar apenas um nome de arquivo (sem barra), salva dentro de exports/langfuse/
    const hasDirectory =
      options.outputFile.includes('/') || options.outputFile.includes('\\');
    resolvedPath = hasDirectory
      ? path.resolve(process.cwd(), options.outputFile)
      : path.join(defaultDir, options.outputFile);
    await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
  } else {
    const fileLabel = options.sessionId
      ? `session-${options.sessionId}`
      : options.traceId
        ? `trace-${options.traceId}`
        : `recent-${options.limit}`;
    resolvedPath = path.join(defaultDir, `langfuse-export-${fileLabel}.json`);
  }

  await fs.writeFile(resolvedPath, jsonString, 'utf-8');
  console.log(`✅ Export JSON salvo com sucesso em: ${resolvedPath}`);
  console.log(
    `📊 Turnos exportados: ${exportPayload.total_turns_exported} | Chamadas de tools: ${exportPayload.total_tool_executions}`
  );
}

const isDirectExecution =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('scripts/export-langfuse-traces.ts');

if (isDirectExecution) {
  main().catch((err) => {
    console.error('❌ Erro ao exportar traces do Langfuse:', err);
    process.exit(1);
  });
}
