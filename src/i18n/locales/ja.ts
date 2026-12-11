import type { MessageShape } from '../types';

export const ja = {
  common: {
    back: '戻る',
    retry: '再試行',
  },
  app: {
    name: 'ステージプレイヤー',
    tagline: 'ステージの一瞬を、途切れさせずに',
  },
  feed: {
    title: 'いま観られるステージ',
    subtitle: '公演{count}本 · HLSライブ配信',
    emptyTitle: 'まだ公演がありません',
    emptyBody: '新しい公演が用意でき次第、ここで一番にご案内します。',
    openSettings: '言語設定',
  },
  stage: {
    synopsis: '公演紹介',
    lineup: '出演',
    streamInfo: '配信情報',
    protocol: 'HLS(m3u8) · アダプティブビットレート',
    publishedAt: '{date} 公開',
    openPlayer: '{title}を再生',
    notFound: '公演が見つかりません',
    notFoundBody: 'リンクが変わったか、配信が終了した公演です。一覧から選び直してください。',
  },
  player: {
    buffering: '読み込み中…',
    error: '動画を再生できません',
    errorBody: '通信状態を確認してから、もう一度お試しください。',
    unsupported:
      'このブラウザはHLS再生に対応していません。最新のChrome・Edge・Firefox・Safariで開いてください。',
    play: '再生',
    pause: '一時停止',
    mute: 'ミュート',
    unmute: 'ミュート解除',
    progress: '再生位置',
    live: 'LIVE',
    vod: '見逃し配信',
  },
  settings: {
    title: '設定',
    language: '言語',
    languageHint: 'アプリ内の文言が選んだ言語にすぐ切り替わります。',
    system: '端末の設定に合わせる',
    systemHint: '現在の端末言語は{language}です。',
    about: '情報',
    version: 'バージョン {version}',
    stack: 'Expo · React Native · TypeScript',
  },
  genre: {
    orchestra: 'オーケストラ',
    dance: 'ダンス',
    musical: 'ミュージカル',
    family: 'ファミリー',
  },
  duration: {
    minutes: '{minutes}分',
    minutesSeconds: '{minutes}分{seconds}秒',
  },
} satisfies MessageShape;
