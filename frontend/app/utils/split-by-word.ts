export interface TextSegment {
  text: string;
  match: boolean;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildPattern(word: string): string {
  const term = word.trim();
  const isPhrase = /\s/.test(term);
  if (isPhrase || term.length <= 4) return escapeRegExp(term);

  const stem = term.replace(/(y|e|s)$/i, '');
  return `${escapeRegExp(stem)}\\w*`;
}

export function splitByWord(text: string | undefined | null, word: string | undefined | null): TextSegment[] {
  const source = text ?? '';
  const term = word?.trim();

  if (!term) return [{ text: source, match: false }];

  const re = new RegExp(`(${buildPattern(term)})`, 'gi');

  return source
    .split(re)
    .map((part, i) => ({ text: part, match: i % 2 === 1 }))
    .filter((s) => s.text !== '');
}
