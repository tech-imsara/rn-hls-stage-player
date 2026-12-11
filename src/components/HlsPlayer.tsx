import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { useVideoPlayer, VideoView, type VideoPlayerStatus } from 'expo-video';

import { formatClock } from '../i18n/format';
import { useTranslation } from '../i18n';
import { colors, radius, spacing, typography } from '../theme/tokens';
import type { HlsPlayerProps } from './HlsPlayer.types';

/**
 * HLS player built on `expo-video`, for iOS and Android.
 *
 * Web renders `HlsPlayer.web.tsx` instead (Metro's platform resolution): mobile
 * players speak HLS natively, while desktop Chrome and Firefox do not, so the
 * web build drives the same controls with `hls.js` over a `<video>` element.
 *
 * State flows one way: player events → React state → controls.
 * `statusChange` drives the loading / error / ready branches, `playingChange`
 * drives the play-pause icon, `timeUpdate` drives the progress bar.
 * Native controls are off so the same controls render on iOS, Android and web.
 */
export function HlsPlayer({ source, autoPlay = false }: HlsPlayerProps) {
  const { t } = useTranslation();

  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
    // 4 updates per second keeps the progress bar smooth without spamming renders.
    instance.timeUpdateEventInterval = 0.25;
    if (autoPlay) instance.play();
  });

  const [status, setStatus] = useState<VideoPlayerStatus>(player.status);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(player.muted);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(player.duration > 0 ? player.duration : 0);
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    const subscriptions = [
      player.addListener('statusChange', (payload) => {
        setStatus(payload.status);
        if (payload.status === 'error') {
          setErrorMessage(payload.error?.message ?? null);
        } else if (payload.status === 'readyToPlay') {
          setErrorMessage(null);
          setDuration(player.duration);
          setCurrentTime(player.currentTime);
        }
      }),
      player.addListener('playingChange', (payload) => {
        setIsPlaying(payload.isPlaying);
      }),
      player.addListener('mutedChange', (payload) => {
        setIsMuted(payload.muted);
      }),
      player.addListener('timeUpdate', (payload) => {
        setCurrentTime(payload.currentTime);
        if (player.duration > 0) setDuration(player.duration);
      }),
    ];

    return () => {
      subscriptions.forEach((subscription) => subscription.remove());
    };
  }, [player]);

  // Replacing the source on the same player keeps playback state consistent
  // when the screen navigates from one show to another.
  const previousSource = useRef(source);
  useEffect(() => {
    if (previousSource.current === source) return;
    previousSource.current = source;
    setErrorMessage(null);
    setCurrentTime(0);
    player.replace(source);
  }, [player, source]);

  const retry = useCallback(() => {
    setErrorMessage(null);
    setStatus('loading');
    player.replace(source);
    player.play();
  }, [player, source]);

  const togglePlayback = useCallback(() => {
    if (status === 'error') {
      retry();
      return;
    }
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [player, retry, status]);

  const toggleMuted = useCallback(() => {
    player.muted = !player.muted;
  }, [player]);

  const seek = useCallback(
    (event: GestureResponderEvent) => {
      if (!duration || trackWidth === 0) return;
      const ratio = Math.min(Math.max(event.nativeEvent.locationX / trackWidth, 0), 1);
      const target = ratio * duration;
      player.seekBy(target - player.currentTime);
      setCurrentTime(target);
    },
    [duration, player, trackWidth],
  );

  const onTrackLayout = useCallback((event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  }, []);

  const isLoading = status === 'loading' || status === 'idle';
  const hasError = status === 'error';
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={false}
        pointerEvents="none"
      />

      {hasError ? (
        <View style={styles.centeredOverlay}>
          <Text style={styles.errorTitle}>{t('player.error')}</Text>
          <Text style={styles.errorBody}>{t('player.errorBody')}</Text>
          {errorMessage ? <Text style={styles.errorDetail}>{errorMessage}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={retry}
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          >
            <Text style={styles.retryLabel}>{t('common.retry')}</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && !hasError ? (
        <View style={styles.centeredOverlay} pointerEvents="none">
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.bufferingLabel}>{t('player.buffering')}</Text>
        </View>
      ) : null}

      {!isLoading && !hasError && !isPlaying ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('player.play')}
          onPress={togglePlayback}
          style={styles.centeredOverlay}
        >
          <View style={styles.bigPlay}>
            <Text style={styles.bigPlayGlyph}>▶</Text>
          </View>
        </Pressable>
      ) : null}

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? t('player.pause') : t('player.play')}
          onPress={togglePlayback}
          hitSlop={8}
        >
          <Text style={styles.controlGlyph}>{isPlaying ? '❚❚' : '▶'}</Text>
        </Pressable>

        <Text style={styles.clock}>{formatClock(currentTime)}</Text>

        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel={t('player.progress')}
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          onLayout={onTrackLayout}
          onPress={seek}
          style={styles.trackHitArea}
        >
          <View style={styles.track}>
            <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
          </View>
        </Pressable>

        <Text style={styles.clock}>{formatClock(duration)}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMuted ? t('player.unmute') : t('player.mute')}
          onPress={toggleMuted}
          hitSlop={8}
        >
          <Text style={styles.controlGlyph}>{isMuted ? '🔇' : '🔊'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const absoluteFill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    borderRadius: radius.md,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  centeredOverlay: {
    ...absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  bigPlay: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 14, 20, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(242, 245, 249, 0.28)',
  },
  bigPlayGlyph: {
    color: colors.text,
    fontSize: 24,
    marginLeft: 4,
  },
  bufferingLabel: {
    color: colors.textMuted,
    ...typography.caption,
  },
  errorTitle: {
    color: colors.text,
    ...typography.title,
    textAlign: 'center',
  },
  errorBody: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
  },
  errorDetail: {
    color: colors.danger,
    ...typography.caption,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  retryLabel: {
    color: colors.background,
    ...typography.label,
  },
  pressed: {
    opacity: 0.72,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(6, 9, 13, 0.55)',
  },
  controlGlyph: {
    color: colors.text,
    fontSize: 13,
    minWidth: 18,
    textAlign: 'center',
  },
  clock: {
    color: colors.textMuted,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  trackHitArea: {
    flex: 1,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  track: {
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(242, 245, 249, 0.22)',
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
});
