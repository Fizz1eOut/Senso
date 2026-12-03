export type TranslateErrorKind =
  | 'aborted'
  | 'timeout'
  | 'bad_request'
  | 'unavailable'
  | 'network'
  | 'unknown';

export interface TranslateError {
  kind: TranslateErrorKind;
  status?: number;
  retryAfterSec?: number;
}

interface FetchLikeError {
  name?: string;
  status?: number;
  statusCode?: number;
  cause?: { name?: string };
  response?: { headers?: Headers };
}

const UNAVAILABLE_STATUSES = new Set([429, 502, 503, 504]);

function parseRetryAfter(value: string | null | undefined): number | undefined {
  if (!value) return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds)) return seconds > 0 ? seconds : undefined;

  const dateMs = Date.parse(value);
  if (Number.isNaN(dateMs)) return undefined;

  const diffSec = Math.ceil((dateMs - Date.now()) / 1000);
  return diffSec > 0 ? diffSec : undefined;
}

export function toTranslateError(error: unknown, userSignal?: AbortSignal): TranslateError {
  const e = error as FetchLikeError;
  const status = e?.statusCode ?? e?.status;

  if (userSignal?.aborted) return { kind: 'aborted' };
  if (e?.name === 'TimeoutError' || e?.cause?.name === 'TimeoutError') {
    return { kind: 'timeout' };
  }
  if (e?.name === 'AbortError' || e?.cause?.name === 'AbortError') {
    return { kind: 'aborted' };
  }

  if (status === 400) return { kind: 'bad_request', status };
  if (status && UNAVAILABLE_STATUSES.has(status)) {
    return {
      kind: 'unavailable',
      status,
      retryAfterSec: parseRetryAfter(e.response?.headers?.get('retry-after')),
    };
  }
  if (status) return { kind: 'unknown', status };

  return { kind: 'network' };
}
