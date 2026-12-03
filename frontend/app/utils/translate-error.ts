import type { TranslateError } from '~/api/translate.errors';

function formatWait(seconds: number): string {
  if (seconds < 60) return `${Math.ceil(seconds)} sec`;
  return `${Math.ceil(seconds / 60)} min`;
}

export function getTranslateErrorMessage(error: TranslateError | null): string {
  switch (error?.kind) {
    case 'aborted':
      return '';
    case 'timeout':
      return 'The server is taking too long to respond. Please try again.';
    case 'bad_request':
      return 'Please enter a word or phrase.';
    case 'unavailable':
      return error.retryAfterSec
        ? `The translation service is temporarily unavailable. Please try again in ${formatWait(error.retryAfterSec)}.`
        : 'The translation service is temporarily unavailable. Please try again later.';
    case 'network':
      return 'No connection to the server. Please check your internet.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
