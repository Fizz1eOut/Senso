export interface ModelConfig {
  id: string
  timeoutMs: number
}

const DEFAULT_MODEL_IDS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
]

const CUSTOM_TIMEOUTS_MS: Record<string, number> = {
  'gemini-3-flash-preview': 20_000,
}

export const DEFAULT_TIMEOUT_MS = 12_000

export const TOTAL_DEADLINE_MS = 35_000

const modelIds = (process.env.GEMINI_MODELS?.split(',') ?? DEFAULT_MODEL_IDS)
  .map((id) => id.trim())
  .filter(Boolean)

export const MODEL_CHAIN: ModelConfig[] = modelIds.map((id) => ({
  id,
  timeoutMs: CUSTOM_TIMEOUTS_MS[id] ?? DEFAULT_TIMEOUT_MS,
}))

export const API_KEYS: string[] = [
  ...new Set(
    [
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_API_KEY_2,
      process.env.GEMINI_API_KEY_3,
    ]
      .map((key) => key?.trim())
      .filter((key): key is string => Boolean(key)),
  ),
]

export const DEBUG_MINIMAL = false