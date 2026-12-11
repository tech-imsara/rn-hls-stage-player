/**
 * Korean is the source of truth for the message tree.
 *
 * Kept as a `const` object rather than a JSON import because `as const` preserves
 * the literal types of every string. That is what lets the compiler read the
 * `{placeholders}` out of a message and type `t()` accordingly — a JSON import
 * widens every value to `string`.
 */
export const ko = {
  common: {
    back: '뒤로',
    retry: '다시 시도',
  },
  app: {
    name: '스테이지 플레이어',
    tagline: '무대 위 순간을, 끊김 없이',
  },
  feed: {
    title: '지금 만나는 무대',
    subtitle: '공연 {count}편 · HLS 라이브 스트리밍',
    emptyTitle: '아직 올라온 공연이 없어요',
    emptyBody: '새 공연이 준비되면 이곳에서 가장 먼저 보여 드릴게요.',
    openSettings: '언어 설정',
  },
  stage: {
    synopsis: '공연 소개',
    lineup: '출연',
    streamInfo: '스트리밍 정보',
    protocol: 'HLS(m3u8) · 적응형 비트레이트',
    publishedAt: '{date} 공개',
    openPlayer: '{title} 재생',
    notFound: '공연을 찾을 수 없어요',
    notFoundBody: '주소가 바뀌었거나 내려간 공연이에요. 목록에서 다시 골라 주세요.',
  },
  player: {
    buffering: '불러오는 중…',
    error: '영상을 재생할 수 없어요',
    errorBody: '네트워크 상태를 확인한 뒤 다시 시도해 주세요.',
    unsupported:
      '이 브라우저는 HLS 재생을 지원하지 않아요. 최신 크롬·엣지·파이어폭스나 사파리에서 열어 주세요.',
    play: '재생',
    pause: '일시정지',
    mute: '음소거',
    unmute: '소리 켜기',
    progress: '재생 위치',
    live: 'LIVE',
    vod: '다시보기',
  },
  settings: {
    title: '설정',
    language: '언어',
    languageHint: '앱 전체 문구가 선택한 언어로 곧바로 바뀝니다.',
    system: '기기 설정 따르기',
    systemHint: '지금 기기 언어는 {language}예요.',
    about: '정보',
    version: '버전 {version}',
    stack: 'Expo · React Native · TypeScript',
  },
  genre: {
    orchestra: '오케스트라',
    dance: '무용',
    musical: '뮤지컬',
    family: '가족극',
  },
  duration: {
    minutes: '{minutes}분',
    minutesSeconds: '{minutes}분 {seconds}초',
  },
} as const;
