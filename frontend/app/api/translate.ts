import type { DictionaryEntry } from '~/types/word.types';
import type { TranslateRequest } from '~/types/translate.types';
import { toTranslateError, type TranslateError } from '~/api/translate.errors';
import { withTimeoutSignal } from '~/api/with-timeout-signal';

const API_URL = 'https://senso-backend-6ipi.onrender.com';

const REQUEST_TIMEOUT_MS = 70_000;

export const translateWord = async (
  word: string,
  signal?: AbortSignal
): Promise<{ data: DictionaryEntry | null; error: TranslateError | null }> => {
  try {
    const data = await $fetch<DictionaryEntry>(`${API_URL}/translate`, {
      method: 'POST',
      body: { word } satisfies TranslateRequest,
      signal: withTimeoutSignal(REQUEST_TIMEOUT_MS, signal),
      retry: 0,
    });

    return { data, error: null };
  } catch (error) {
    return { data: null, error: toTranslateError(error, signal) };
  }
};
