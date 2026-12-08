import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  useI18n,
  useTranslation,
  type LocalePreference,
} from '../src/i18n';
import { colors, radius, spacing, typography } from '../src/theme/tokens';

type Option = {
  readonly value: LocalePreference;
  readonly label: string;
  readonly hint?: string;
};

function LanguageOption({
  option,
  selected,
  onSelect,
}: {
  readonly option: Option;
  readonly selected: boolean;
  readonly onSelect: (value: LocalePreference) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => onSelect(option.value)}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <View style={styles.optionText}>
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
          {option.label}
        </Text>
        {option.hint ? <Text style={styles.optionHint}>{option.hint}</Text> : null}
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { preference, setPreference, deviceLocale } = useI18n();

  const options: readonly Option[] = [
    {
      value: 'system',
      label: t('settings.system'),
      hint: t('settings.systemHint', { language: LOCALE_LABELS[deviceLocale] }),
    },
    ...SUPPORTED_LOCALES.map((locale) => ({ value: locale, label: LOCALE_LABELS[locale] })),
  ];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        <Text style={styles.sectionHint}>{t('settings.languageHint')}</Text>
        <View style={styles.card}>
          {options.map((option, index) => (
            <View key={option.value}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <LanguageOption
                option={option}
                selected={preference === option.value}
                onSelect={setPreference}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>{t('app.name')}</Text>
            <Text style={styles.aboutValue}>
              {t('settings.version', { version: Constants.expoConfig?.version ?? '0.1.0' })}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>{t('settings.stack')}</Text>
            <Text style={styles.aboutValue}>HLS · expo-video</Text>
          </View>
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
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    ...typography.label,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionHint: {
    color: colors.textMuted,
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  card: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.72,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    color: colors.text,
    ...typography.body,
  },
  optionLabelSelected: {
    fontWeight: '700',
  },
  optionHint: {
    color: colors.textMuted,
    ...typography.caption,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  aboutLabel: {
    color: colors.text,
    ...typography.body,
  },
  aboutValue: {
    color: colors.textMuted,
    ...typography.caption,
  },
});
