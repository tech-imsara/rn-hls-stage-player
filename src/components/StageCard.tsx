import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Stage } from '../data/stages';
import { formatDate, pickLocalized } from '../i18n/format';
import { useTranslation } from '../i18n';
import { colors, radius, spacing, typography } from '../theme/tokens';

type StageCardProps = {
  readonly stage: Stage;
  readonly onPress: () => void;
};

export function StageCard({ stage, onPress }: StageCardProps) {
  const { t, locale } = useTranslation();
  const title = pickLocalized(stage.title, locale);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('stage.openPlayer', { title })}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.poster, { backgroundColor: stage.accent }]}>
        {stage.isLive ? (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveLabel}>{t('player.live')}</Text>
          </View>
        ) : null}
        <Text style={styles.posterGenre}>{t(`genre.${stage.genre}`)}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {t('duration.minutes', { minutes: Math.round(stage.durationSeconds / 60) })} ·{' '}
          {formatDate(stage.publishedAt, locale)}
        </Text>
        <Text style={styles.synopsis} numberOfLines={2}>
          {pickLocalized(stage.synopsis, locale)}
        </Text>
        <View style={styles.tagRow}>
          <View style={styles.tag}>
            <Text style={styles.tagLabel}>{t('stage.protocol')}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.78,
  },
  poster: {
    width: 88,
    height: 118,
    borderRadius: radius.md,
    padding: spacing.sm,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11, 15, 20, 0.72)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.live,
  },
  liveLabel: {
    color: colors.text,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  posterGenre: {
    color: 'rgba(11, 15, 20, 0.72)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    ...typography.title,
  },
  meta: {
    color: colors.textMuted,
    ...typography.caption,
  },
  synopsis: {
    color: colors.textMuted,
    ...typography.body,
    fontSize: 13,
    lineHeight: 19,
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  tagLabel: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '600',
  },
});
