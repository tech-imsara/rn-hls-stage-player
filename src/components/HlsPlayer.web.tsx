import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Hls, { ErrorTypes, Events } from 'hls.js';

import { formatClock } from '../i18n/format';
import { useTranslation } from '../i18n';
import { colors, radius, spacing, typography } from '../theme/tokens';
import type { HlsPlayerProps } from './HlsPlayer.types';

type WebPlayerStatus = 'loading' | 'ready' | 'error';

/**
 * HLS player for the web build.
 *
 * `expo-video` on web hands the playlist to the browser's `<video>`, which only
 * plays HLS natively in Safari. Desktop Chrome, Edge and Firefox need
 * Media Source Extensions driven by `hls.js`, so this file mirrors the native
 * player's state and controls over a `<video>` element:
 *
 * 1. Safari (native HLS) → `video.src = playlist`
 * 2. Chrome / Edge / Firefox → `hls.js` attaches to the same element
 * 3. neither → the same error + retry UI, with an "unsupported" note
 *
 * Safari is recognised by its vendor string rather than by `canPlayType` alone:
 * recent Chrome versions answer "maybe" to `application/vnd.apple.mpegurl` and
 * then fail with `MEDIA_ERR_SRC_NOT_SUPPORTED`, so `hls.js` is asked first.
 *
 * Play, pause, mute, seek, progress and the retry flow behave exactly as they
 * do on iOS and Android, and every label comes from the shared i18n dictionary.
 */
export function HlsPlayer({ source, autoPlay = false }: HlsPlayerProps) {
  const { t } = useTranslation();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Play once the first frames are decodable; Chrome rejects play() before that.
  const wantsAutoplay = useRef(autoPlay);
  const [reloadToken, setReloadToken] = useState(0);

  const [status, setStatus] = useState<WebPlayerStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUnsupported, setIsUnsupported] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setStatus('loading');
    setErrorMessage(null);
    setIsUnsupported(false);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);

    let hls: Hls | null = null;
    // One recovery per failure kind; a second fatal error shows the retry UI
    // instead of looping on a stream that is genuinely gone.
    let recoveries = 0;

    const playIfWanted = () => {
      if (!wantsAutoplay.current) return;
      wantsAutoplay.current = false;
      void video.play().catch(() => {
        // Sound-on autoplay is blocked until the viewer presses play; the
        // big play button is already on screen for that case.
      });
    };

    const readDuration = () => {
      // Live playlists report Infinity — keep 0 so clocks show 0:00.
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    };

    const onLoadedMetadata = () => {
      readDuration();
      setCurrentTime(video.currentTime);
      setStatus('ready');
      playIfWanted();
    };
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onVolumeChange = () => setIsMuted(video.muted);
    const onVideoError = () => {
      setStatus('error');
      setErrorMessage(video.error?.message ?? null);
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('durationchange', readDuration);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('volumechange', onVolumeChange);
    video.addEventListener('error', onVideoError);

    const canPlayNativeHls = video.canPlayType('application/vnd.apple.mpegurl') !== '';
    // Only WebKit actually plays HLS natively; every browser on iOS reports
    // Safari's vendor string, and there native playback is the right choice.
    const isWebKit = navigator.vendor === 'Apple Computer, Inc.';

    if (canPlayNativeHls && isWebKit) {
      // Safari: the element speaks HLS itself, with its own ABR and AirPlay.
      video.src = source;
    } else if (Hls.isSupported()) {
      hls = new Hls({
        // hls.js's worker bundle does not survive Metro's module transform,
        // so parse the playlist on the main thread instead of a blob worker.
        enableWorker: false,
      });

      hls.on(Events.ERROR, (_event, data) => {
        if (!data.fatal || !hls) return;

        // A playlist that never arrived cannot be fixed by restarting the
        // loader: let it reach the error UI so retry() builds a fresh instance.
        const isManifestFailure = String(data.details).startsWith('manifest');

        if (!isManifestFailure && data.type === ErrorTypes.NETWORK_ERROR && recoveries < 1) {
          recoveries += 1;
          hls.startLoad();
          return;
        }
        if (!isManifestFailure && data.type === ErrorTypes.MEDIA_ERROR && recoveries < 1) {
          recoveries += 1;
          hls.recoverMediaError();
          return;
        }

        setStatus('error');
        setErrorMessage(data.details ?? data.type);
      });

      hls.loadSource(source);
      hls.attachMedia(video);
    } else if (canPlayNativeHls) {
      // Last resort: a browser that cannot drive MSE but claims native HLS.
      video.src = source;
    } else {
      setStatus('error');
      setIsUnsupported(true);
    }

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('durationchange', readDuration);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('volumechange', onVolumeChange);
      video.removeEventListener('error', onVideoError);

      if (hls) {
        hls.destroy();
      } else {
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [source, reloadToken]);

  const retry = useCallback(() => {
    wantsAutoplay.current = true;
    setReloadToken((token) => token + 1);
  }, []);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (status === 'error') {
      retry();
      return;
    }
    if (video.paused) {
      void video.play().catch(() => {
        // A rejected play() keeps the big play button up; errors surface
        // through the element's own `error` event.
      });
    } else {
      video.pause();
    }
  }, [retry, status]);

  const toggleMuted = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
  }, []);

  const seek = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const mediaDuration = Number.isFinite(video.duration) ? video.duration : 0;
    const rect = event.currentTarget.getBoundingClientRect();
    if (mediaDuration <= 0 || rect.width === 0) return;
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const target = ratio * mediaDuration;
    video.currentTime = target;
    setCurrentTime(target);
  }, []);

  const isLoading = status === 'loading';
  const hasError = status === 'error';
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  return (
    <View style={styles.container}>
      <video ref={videoRef} playsInline style={VIDEO_STYLE} />

      {hasError ? (
        <View style={styles.centeredOverlay}>
          <Text style={styles.errorTitle}>{t('player.error')}</Text>
          <Text style={styles.errorBody}>
            {isUnsupported ? t('player.unsupported') : t('player.errorBody')}
          </Text>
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

        <div
          role="slider"
          aria-label={t('player.progress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          onClick={seek}
          style={PROGRESS_HIT_STYLE}
        >
          <div style={PROGRESS_TRACK_STYLE}>
            <div style={{ ...PROGRESS_FILL_STYLE, width: `${progress * 100}%` }} />
          </div>
        </div>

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

/**
 * Plain CSS for the DOM `<video>`: it sits under the React Native overlays, so
 * it is absolutely filled and click-through, exactly like `VideoView` was.
 */
const VIDEO_STYLE: CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  backgroundColor: '#000000',
  pointerEvents: 'none',
};

/**
 * The progress bar is plain DOM rather than a `Pressable`: react-native-web's
 * press event carries no `locationX`, but a real click event has `clientX`, and
 * `currentTarget` gives the hit area's exact geometry for the seek ratio.
 */
const PROGRESS_HIT_STYLE: CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  paddingTop: spacing.sm,
  paddingBottom: spacing.sm,
  cursor: 'pointer',
};

const PROGRESS_TRACK_STYLE: CSSProperties = {
  width: '100%',
  height: 3,
  borderRadius: radius.pill,
  backgroundColor: 'rgba(242, 245, 249, 0.22)',
  overflow: 'hidden',
};

const PROGRESS_FILL_STYLE: CSSProperties = {
  height: '100%',
  backgroundColor: colors.accent,
};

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
});
