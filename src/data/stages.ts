import type { LocalizedText } from '../i18n/types';

export type Genre = 'orchestra' | 'dance' | 'musical' | 'family';

export type Stage = {
  readonly id: string;
  readonly title: LocalizedText;
  readonly synopsis: LocalizedText;
  readonly lineup: readonly string[];
  readonly genre: Genre;
  /** HLS playlist (.m3u8). The player feeds this straight to expo-video. */
  readonly hlsUrl: string;
  readonly durationSeconds: number;
  readonly publishedAt: string;
  readonly isLive: boolean;
  /** Poster tile colour while real artwork is not in the repo yet. */
  readonly accent: string;
};

/**
 * Sample catalogue. The streams are public HLS test assets, so the project runs
 * without any private CDN or token — swap the URLs for the real ones later.
 */
export const STAGES: readonly Stage[] = [
  {
    id: 'spring-overture',
    title: {
      ko: '봄의 서곡',
      en: 'Spring Overture',
      ja: '春の序曲',
    },
    synopsis: {
      ko: '현악 5중주와 타악기가 만나는 60분. 계절이 바뀌는 순간을 소리로 그려 냅니다.',
      en: 'Sixty minutes where a string quintet meets percussion, painting the exact moment a season turns.',
      ja: '弦楽五重奏と打楽器が出会う60分。季節が移ろう瞬間を音で描きます。',
    },
    lineup: ['한지우', 'Mira Lindqvist', '오세훈', '박가온'],
    genre: 'orchestra',
    hlsUrl:
      'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
    durationSeconds: 1860,
    publishedAt: '2026-12-04T11:00:00+09:00',
    isLive: true,
    accent: '#5B8DEF',
  },
  {
    id: 'forest-friends',
    title: {
      ko: '숲속의 친구들',
      en: 'Friends in the Forest',
      ja: '森のなかまたち',
    },
    synopsis: {
      ko: '아이와 함께 보는 그림자 인형극. 말없이 몸짓으로만 이야기하는 10분짜리 무대입니다.',
      en: 'A shadow-puppet show for the whole family: ten minutes of story told entirely through movement.',
      ja: '子どもと一緒に観る影絵人形劇。言葉を使わず、動きだけで語る10分の舞台です。',
    },
    lineup: ['극단 노을', '김도담'],
    genre: 'family',
    hlsUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    durationSeconds: 596,
    publishedAt: '2026-11-28T15:30:00+09:00',
    isLive: false,
    accent: '#F2A65A',
  },
  {
    id: 'dream-of-steel',
    title: {
      ko: '강철의 꿈',
      en: 'Dream of Steel',
      ja: '鋼の夢',
    },
    synopsis: {
      ko: '도시의 골조 위에서 이어지는 현대무용. 산업과 몸이 부딪히는 순간을 기록했습니다.',
      en: 'Contemporary dance staged on the frame of a city — a record of industry meeting the body.',
      ja: '都市の骨組みの上で続くコンテンポラリーダンス。産業と身体がぶつかる瞬間を記録しました。',
    },
    lineup: ['정하람', 'Studio Maru'],
    genre: 'dance',
    hlsUrl: 'https://test-streams.mux.dev/tos_ismc/main.m3u8',
    durationSeconds: 734,
    publishedAt: '2026-11-21T19:00:00+09:00',
    isLive: false,
    accent: '#7FD1C1',
  },
  {
    id: 'midnight-session',
    title: {
      ko: '자정의 세션',
      en: 'Midnight Session',
      ja: '真夜中のセッション',
    },
    synopsis: {
      ko: '한 테이크로 이어지는 재즈 뮤지컬. 카메라가 무대를 떠나지 않는 12분의 라이브입니다.',
      en: 'A jazz musical in a single take — twelve minutes where the camera never leaves the stage.',
      ja: 'ワンテイクで続くジャズミュージカル。カメラが舞台を離れない12分のライブです。',
    },
    lineup: ['윤슬', 'The Blue Notes'],
    genre: 'musical',
    hlsUrl: 'https://test-streams.mux.dev/pts_shift/master.m3u8',
    durationSeconds: 288,
    publishedAt: '2026-12-08T21:00:00+09:00',
    isLive: true,
    accent: '#C08BFF',
  },
];

export function findStage(id: string | undefined): Stage | undefined {
  return STAGES.find((stage) => stage.id === id);
}
