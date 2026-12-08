import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { resolveLocale } from './dictionaries';
import { createTranslator } from './translate';
import type { Locale, LocalePreference, Translate } from './types';

type I18nContextValue = {
  /** The locale actually in use, after resolving `system`. */
  readonly locale: Locale;
  /** What the user picked — `system` or an explicit locale. */
  readonly preference: LocalePreference;
  /** The locale the device reports, used as the value of `system`. */
  readonly deviceLocale: Locale;
  readonly t: Translate;
  readonly setPreference: (next: LocalePreference) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

type I18nProviderProps = PropsWithChildren<{
  /** Pass a value in tests or a story to skip device detection. */
  initialPreference?: LocalePreference;
}>;

export function I18nProvider({ children, initialPreference = 'system' }: I18nProviderProps) {
  const [preference, setPreference] = useState<LocalePreference>(initialPreference);

  const deviceLocale = useMemo(() => {
    const [primary] = getLocales();
    return resolveLocale(primary?.languageTag ?? primary?.languageCode);
  }, []);

  const locale: Locale = preference === 'system' ? deviceLocale : preference;

  // One translator per locale: `t` keeps a stable identity between renders
  // of the same language, so memoized children are not re-rendered needlessly.
  const t = useMemo(() => createTranslator(locale), [locale]);

  const selectPreference = useCallback((next: LocalePreference) => {
    setPreference(next);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, preference, deviceLocale, t, setPreference: selectPreference }),
    [locale, preference, deviceLocale, t, selectPreference],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function useI18nContext(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used inside <I18nProvider>.');
  }
  return context;
}

export function useI18n(): I18nContextValue {
  return useI18nContext();
}

export function useTranslation(): { t: Translate; locale: Locale } {
  const { t, locale } = useI18nContext();
  return { t, locale };
}
