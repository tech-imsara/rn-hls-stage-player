/**
 * Compile-time contract for the i18n API.
 *
 * This file is never bundled — `tsc --noEmit` is the test runner.
 * Each `@ts-expect-error` fails the build if the expression below it suddenly
 * starts to type-check, so the guarantees cannot quietly rot.
 */
import { createTranslator } from '../translate';

const t = createTranslator('ko');

// A key that interpolates `{count}` must be called with it.
// @ts-expect-error params are required for keys with placeholders
t('feed.subtitle');

// Parameter names come from the Korean template itself.
// @ts-expect-error `total` is not a placeholder of feed.subtitle
t('feed.subtitle', { total: 3 });

// A key without placeholders takes no second argument.
// @ts-expect-error feed.title takes no params
t('feed.title', { count: 1 });

// Only real dotted paths of the dictionary are accepted.
// @ts-expect-error unknown key
t('feed.nope');

// The happy paths.
export const valid = [
  t('feed.title'),
  t('feed.subtitle', { count: 4 }),
  t('stage.openPlayer', { title: '봄의 서곡' }),
  t('duration.minutesSeconds', { minutes: 3, seconds: 20 }),
];
