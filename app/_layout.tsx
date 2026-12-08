import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { I18nProvider, useTranslation } from '../src/i18n';
import { colors } from '../src/theme/tokens';

function RootStack() {
  const { t } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text, fontWeight: '600' },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: t('feed.title') }} />
      <Stack.Screen name="stage/[id]" options={{ title: '' }} />
      <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <I18nProvider>
      {/* The provider sits above the navigator, so a language change re-renders
          every screen — header titles included — without a reload. */}
      <StatusBar style="light" />
      <RootStack />
    </I18nProvider>
  );
}
