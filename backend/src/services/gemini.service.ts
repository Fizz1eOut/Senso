import { GoogleGenAI } from '@google/genai'
import {
  API_KEYS,
  MODEL_CHAIN,
  TOTAL_DEADLINE_MS,
  DEBUG_MINIMAL,
} from '../config/gemini.config'
import { MINIMAL_SCHEMA, RESPONSE_SCHEMA } from '../schemas/dictionaryEntry.schema'
import { buildPrompt } from '../prompts/dictionary.prompt'
import {
  cooldownLeftMs,
  isCoolingDown,
  msUntilPacificMidnight,
  setCooldown,
} from './modelCooldown.service'
import type { GeminiEntry } from '../types/dictionary.types'

if (API_KEYS.length === 0) {
  throw new Error('GEMINI_API_KEY must be set in .env')
}

const clients = API_KEYS.map((apiKey) => new GoogleGenAI({ apiKey }))

let preferredKeyIdx = 0

const MIN_ATTEMPT_BUDGET_MS = 3_000
const MAX_UNEXPECTED_FAILURES = 2
const MAX_RETRY_AFTER_SEC = 600

export class AllGeminiModelsFailedError extends Error {
  constructor(
    public readonly cause: unknown,
    public readonly retryAfterSec?: number,
  ) {
    super('All Gemini models failed or quota exceeded')
    this.name = 'AllGeminiModelsFailedError'
  }
}

class GeminiTimeoutError extends Error {
  constructor(ms: number) {
    super(`Gemini request timed out after ${ms}ms`)
    this.name = 'GeminiTimeoutError'
  }
}

class InvalidOutputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidOutputError'
  }
}

type FailureKind =
  | 'daily_quota'
  | 'rate_limit'
  | 'timeout'
  | 'overloaded'
  | 'model_not_found'
  | 'auth'
  | 'bad_output'
  | 'other'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function errorStatus(error: unknown): number | undefined {
  const e = error as { status?: unknown; code?: unknown; error?: { code?: unknown } }
  const status = e?.status ?? e?.code ?? e?.error?.code
  return typeof status === 'number' ? status : undefined
}

function classify(error: unknown): FailureKind {
  if (error instanceof GeminiTimeoutError) return 'timeout'
  if (error instanceof InvalidOutputError || error instanceof SyntaxError) return 'bad_output'

  const status = errorStatus(error)
  const message = errorMessage(error)

  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(message)) {
    return /per ?day|daily/i.test(message) ? 'daily_quota' : 'rate_limit'
  }
  if (status === 401 || status === 403 || /api key/i.test(message)) return 'auth'
  if (status === 404 || /not found|not supported/i.test(message)) return 'model_not_found'
  if (status === 500 || status === 503 || /overloaded|unavailable/i.test(message)) {
    return 'overloaded'
  }
  return 'other'
}

function cooldownFor(kind: FailureKind): number {
  switch (kind) {
    case 'daily_quota':
      return msUntilPacificMidnight() + 60_000
    case 'rate_limit':
    case 'timeout':
      return 60_000
    case 'overloaded':
      return 30_000
    case 'model_not_found':
      return 6 * 60 * 60_000
    case 'auth':
      return 60 * 60_000
    default:
      return 0
  }
}

function abortable<T>(promise: Promise<T>, signal: AbortSignal, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new GeminiTimeoutError(ms))
    if (signal.aborted) return onAbort()
    signal.addEventListener('abort', onAbort, { once: true })
    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener('abort', onAbort))
  })
}

function parseEntry(text: string): GeminiEntry {
  const data = JSON.parse(text) as Partial<GeminiEntry>

  const valid =
    typeof data?.word === 'string' &&
    typeof data.shortTranslation === 'string' &&
    Array.isArray(data.meanings) &&
    Array.isArray(data.collocations) &&
    Array.isArray(data.allTranslations) &&
    Array.isArray(data.wordFamily) &&
    Array.isArray(data.examples) &&
    typeof data.frequency === 'number'

  if (!valid) throw new InvalidOutputError('Gemini returned JSON with missing fields')
  return data as GeminiEntry
}

export async function fetchDictionaryEntryFromGemini(
  word: string,
  reqId: string,
): Promise<GeminiEntry> {
  const prompt = buildPrompt(word)
  const deadline = Date.now() + TOTAL_DEADLINE_MS

  const keyOrder = clients.map((_, i) => (preferredKeyIdx + i) % clients.length)
  const candidates = MODEL_CHAIN.flatMap((model) =>
    keyOrder.map((keyIdx) => ({ ...model, keyIdx })),
  )

  let lastError: unknown = null
  let unexpectedFailures = 0

  for (const { id: model, timeoutMs, keyIdx } of candidates) {
    if (isCoolingDown(keyIdx, model)) continue

    const remaining = deadline - Date.now()
    if (remaining < MIN_ATTEMPT_BUDGET_MS) {
      console.warn(`[${reqId}] Global deadline reached, giving up`)
      break
    }

    const attemptTimeout = Math.min(timeoutMs, remaining)
    const tag = `${model} (key #${keyIdx + 1})`
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), attemptTimeout)

    try {
      console.log(`[${reqId}] Trying ${tag}, timeout ${attemptTimeout}ms`)

      const interaction = await abortable(
        clients[keyIdx].interactions.create(
          {
            model,
            input: prompt,
            generation_config: { thinking_level: 'low' },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: DEBUG_MINIMAL ? MINIMAL_SCHEMA : RESPONSE_SCHEMA,
            },
          },
          { signal: controller.signal, maxRetries: 0 },
        ),
        controller.signal,
        attemptTimeout,
      )

      const outputText = interaction.output_text
      if (!outputText) throw new InvalidOutputError('Gemini returned empty output_text')

      const entry = parseEntry(outputText)
      preferredKeyIdx = keyIdx
      console.log(`[${reqId}] SUCCESS with ${tag}`)
      return entry
    } catch (error) {
      lastError = error
      const kind = controller.signal.aborted ? 'timeout' : classify(error)
      const cooldownMs = cooldownFor(kind)

      if (cooldownMs > 0) setCooldown(keyIdx, model, cooldownMs)

      console.warn(
        `[${reqId}] ${tag} failed: ${kind}` +
          (cooldownMs > 0 ? ` (cooldown ${Math.round(cooldownMs / 1000)}s)` : '') +
          ` | ${errorMessage(error).slice(0, 300)}`,
      )

      if (kind === 'bad_output' || kind === 'other') {
        unexpectedFailures += 1
        if (unexpectedFailures >= MAX_UNEXPECTED_FAILURES) break
      }
    } finally {
      clearTimeout(timer)
    }
  }

  const lefts = candidates
    .map(({ id, keyIdx }) => cooldownLeftMs(keyIdx, id))
    .filter((ms) => ms > 0)
  const retryAfterSec = lefts.length
    ? Math.min(MAX_RETRY_AFTER_SEC, Math.max(1, Math.ceil(Math.min(...lefts) / 1000)))
    : undefined

  throw new AllGeminiModelsFailedError(lastError, retryAfterSec)
}