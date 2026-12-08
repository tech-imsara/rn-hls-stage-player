import { FALLBACK_LOCALE, dictionaries } from './dictionaries';
import type { Locale, MessageShape, Translate, TranslationKey } from './types';

const PLACEHOLDER_PATTERN = /\{(\w+)\}/g;

/** Walks `'stage.synopsis'` down the message tree and returns a string leaf. */
function lookup(dictionary: MessageShape, key: string): string | undefined {
  let node: unknown = dictionary;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(PLACEHOLDER_PATTERN, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/**
 * Builds a translator bound to one locale.
 * A key missing from the active locale falls back to Korean, then to the raw key
 * so a broken label is obvious in development instead of rendering as `undefined`.
 */
export function createTranslator(locale: Locale): Translate {
  const dictionary = dictionaries[locale] ?? dictionaries[FALLBACK_LOCALE];

  const translate = (key: TranslationKey, ...args: unknown[]): string => {
    const template = lookup(dictionary, key) ?? lookup(dictionaries[FALLBACK_LOCALE], key) ?? key;
    return interpolate(template, args[0] as Record<string, string | number> | undefined);
  };

  return translate as unknown as Translate;
}
