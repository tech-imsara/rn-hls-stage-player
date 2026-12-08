import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HlsPlayer } from '../../src/components/HlsPlayer';
import { findStage } from '../../src/data/stages';
import { formatDate, pickLocalized, useTranslation } from '../../src/i18n';
import { colors, radius, spacing, typography } from '../../src/theme/tokens';

export default function StageDetailScreen() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const stage = useMemo(() => findStage(id), [id]);

  if (!stage) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: '' }} />
        <Text style={styles.notFoundTitle}>{t('stage.notFound')}</Text>
        <Text style={styles.notFoundBody}>{t('stage.notFoundBody')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>{t('feed.title')}</Text>
        </Pressable>
      </View>
    );
  }

  const title = pickLocalized(stage.title, locale);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title }} />

      <HlsPlayer source={stage.hlsUrl} />

      <View style={styles.heading}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, stage.isLive ? styles.badgeLive : styles.badgeVod]}>
            <Text style={[styles.badgeLabel, stage.isLive && styles.badgeLabelLive]}>
              {stage.isLive ? t('player.live') : t('player.vod')}
            </Text>
          </View>
          <Text style={styles.meta}>{t(`genre.${stage.genre}`)}</Text>
          <Text style={styles.meta}>·</Text>
          <Text style={styles.meta}>
            {t('duration.minutesSeconds', {
              minutes: Math.floor(stage.durationSeconds / 60),
              seconds: stage.durationSeconds % 60,
            })}
          </Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {t('stage.publishedAt', { date: formatDate(stage.publishedAt, locale) })}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('stage.synopsis')}</Text>
        <Text style={styles.body}>{pickLocalized(stage.synopsis, locale)}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('stage.lineup')}</Text>
        <View style={styles.chipRow}>
          {stage.lineup.map((member) => (
            <View key={member} style={styles.chip}>
              <Text style={styles.chipLabel}>{member}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('stage.streamInfo')}</Text>
        <View style={styles.streamCard}>
          <Text style={styles.streamProtocol}>{t('stage.protocol')}</Text>
          <Text selectable style={styles.streamUrl} numberOfLines={2}>
            {stage.hlsUrl}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  heading: {
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeLive: {
    backgroundColor: 'rgba(255, 77, 109, 0.16)',
  },
  badgeVod: {
    backgroundColor: colors.surfaceRaised,
  },
  badgeLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  badgeLabelLive: {
    color: colors.live,
  },
  meta: {
    color: colors.textMuted,
    ...typography.caption,
  },
  title: {
    color: colors.text,
    ...typography.display,
  },
  subtitle: {
    color: colors.textMuted,
    ...typography.caption,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    ...typography.label,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  body: {
    color: colors.textMuted,
    ...typography.body,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipLabel: {
    color: colors.text,
    ...typography.caption,
  },
  streamCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  streamProtocol: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '600',
  },
  streamUrl: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  notFoundTitle: {
    color: colors.text,
    ...typography.title,
    textAlign: 'center',
  },
  notFoundBody: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  buttonLabel: {
    color: colors.background,
    ...typography.label,
  },
  pressed: {
    opacity: 0.72,
  },
});
