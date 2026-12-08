import { en } from './locales/en';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import type { Locale, LocalePreference, MessageShape } from './types';

/**
 * Typed as `MessageShape`, so a locale that misses a key from `ko.ts`
 * fails the type check instead of silently rendering a blank label.
 */
export const dictionaries: Record<Locale, MessageShape> = { ko, en, ja };

export const FALLBACK_LOCALE: Locale = 'ko';

export const SUPPORTED_LOCALES: readonly Locale[] = ['ko', 'en', 'ja'];

/** Each language named in that language — a language picker should not need a translation. */
export const LOCALE_LABELS: Record<Locale, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
};

export const DEFAULT_PREFERENCE: LocalePreference = 'system';

/**
 * Maps any language tag the device reports (`ko-KR`, `ja`, `zh-Hans`…) onto a
 * supported locale. Anything we do not ship falls back to Korean.
 */
export function resolveLocale(languageTag: string | null | undefined): Locale {
  const primary = (languageTag ?? '').toLowerCase().split(/[-_]/)[0];
  const match = SUPPORTED_LOCALES.find((locale) => locale === primary);
  return match ?? FALLBACK_LOCALE;
}

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
