import { ko } from './locales/ko';

/**
 * `ko.ts` is the source of truth for the message tree.
 * Every other locale has to mirror its shape, so adding a key here
 * turns into a compile error in `en.ts` / `ja.ts` until they catch up.
 */
export type Messages = typeof ko;

type Widen<T> = {
  [K in keyof T]: T[K] extends string ? string : Widen<T[K]>;
};

/** Same nesting as `ko.ts`, but any string is allowed. */
export type MessageShape = Widen<Messages>;

export type Locale = 'ko' | 'en' | 'ja';

/** What the user chose in Settings. `system` follows the device language. */
export type LocalePreference = 'system' | Locale;

/** A piece of content metadata translated per locale (not a UI string). */
export type LocalizedText = Readonly<Record<Locale, string>>;

type LeafPaths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : LeafPaths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** Every dotted key path of the dictionary: `'feed.title' | 'stage.synopsis' | …` */
export type TranslationKey = LeafPaths<Messages>;

type PathValue<T, P extends string> = P extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? PathValue<T[Head], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

type Placeholders<S extends string> = S extends `${string}{${infer Name}}${infer Rest}`
  ? Name | Placeholders<Rest>
  : never;

/** Names of the `{placeholders}` a given key contains, read off the Korean text. */
export type PlaceholderName<K extends TranslationKey> = Placeholders<
  PathValue<Messages, K> & string
>;

export type TranslationParams<K extends TranslationKey> = Record<
  PlaceholderName<K>,
  string | number
>;

/**
 * `t('feed.title')` takes no second argument,
 * `t('feed.subtitle')` demands `{ count }` — both enforced by the compiler.
 */
export type KeysWithoutParams = {
  [K in TranslationKey]: [PlaceholderName<K>] extends [never] ? K : never;
}[TranslationKey];

export type KeysWithParams = {
  [K in TranslationKey]: [PlaceholderName<K>] extends [never] ? never : K;
}[TranslationKey];

export type Translate = {
  (key: KeysWithoutParams): string;
  <K extends KeysWithParams>(key: K, params: TranslationParams<K>): string;
};
