import type { MessageShape } from '../types';

/**
 * `satisfies` checks the shape against `ko.ts`: a key that exists in Korean but
 * is missing here is a compile error, and so is a key that does not exist there.
 */
export const en = {
  common: {
    back: 'Back',
    retry: 'Try again',
  },
  app: {
    name: 'Stage Player',
    tagline: 'Every moment on stage, without the hiccups',
  },
  feed: {
    title: 'On stage right now',
    subtitle: '{count} shows · live HLS streaming',
    emptyTitle: 'No shows yet',
    emptyBody: 'New shows will show up here first.',
    openSettings: 'Language',
  },
  stage: {
    synopsis: 'About the show',
    lineup: 'Cast',
    streamInfo: 'Streaming info',
    protocol: 'HLS (m3u8) · adaptive bitrate',
    publishedAt: 'Released {date}',
    openPlayer: 'Play {title}',
    notFound: "We couldn't find that show",
    notFoundBody:
      'The link may have changed or the show is no longer available. Please pick another from the list.',
  },
  player: {
    buffering: 'Loading…',
    error: "This video can't be played",
    errorBody: 'Check your connection and try again.',
    unsupported:
      "This browser can't play HLS video. Open the page in an up-to-date Chrome, Edge, Firefox or Safari.",
    play: 'Play',
    pause: 'Pause',
    mute: 'Mute',
    unmute: 'Unmute',
    progress: 'Playback position',
    live: 'LIVE',
    vod: 'Replay',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    languageHint: 'Every label in the app switches to the language you pick.',
    system: 'Follow device settings',
    systemHint: 'Your device language is {language}.',
    about: 'About',
    version: 'Version {version}',
    stack: 'Expo · React Native · TypeScript',
  },
  genre: {
    orchestra: 'Orchestra',
    dance: 'Dance',
    musical: 'Musical',
    family: 'Family',
  },
  duration: {
    minutes: '{minutes} min',
    minutesSeconds: '{minutes} min {seconds} sec',
  },
} satisfies MessageShape;
