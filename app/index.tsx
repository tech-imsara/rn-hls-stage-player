import { useRouter, Stack } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { StageCard } from '../src/components/StageCard';
import { STAGES, type Stage } from '../src/data/stages';
import { LOCALE_LABELS, useTranslation } from '../src/i18n';
import { colors, radius, spacing, typography } from '../src/theme/tokens';

function SettingsButton() {
  const { t, locale } = useTranslation();
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('feed.openSettings')}
      onPress={() => router.push('/settings')}
      hitSlop={8}
      style={({ pressed }) => [styles.languageChip, pressed && styles.pressed]}
    >
      <Text style={styles.languageChipLabel}>{LOCALE_LABELS[locale]}</Text>
    </Pressable>
  );
}

export default function StageFeedScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const renderItem = useCallback(
    ({ item }: { item: Stage }) => (
      <StageCard
        stage={item}
        onPress={() => router.push({ pathname: '/stage/[id]', params: { id: item.id } })}
      />
    ),
    [router],
  );

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <SettingsButton /> }} />
      <FlatList
        data={STAGES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>{t('app.tagline')}</Text>
            <Text style={styles.title}>{t('feed.title')}</Text>
            <Text style={styles.subtitle}>{t('feed.subtitle', { count: STAGES.length })}</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{t('feed.emptyTitle')}</Text>
            <Text style={styles.emptyBody}>{t('feed.emptyBody')}</Text>
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    ...typography.display,
  },
  subtitle: {
    color: colors.textMuted,
    ...typography.body,
  },
  separator: {
    height: spacing.md,
  },
  empty: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    ...typography.title,
  },
  emptyBody: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
  },
  languageChip: {
    marginRight: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageChipLabel: {
    color: colors.text,
    ...typography.caption,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.72,
  },
});
