# Stage Player

무대 공연 콘텐츠를 **HLS(.m3u8)로 스트리밍**하고, 앱 전체 문구를 **한국어 · 영어 · 일본어**로 즉시 전환하는
Expo(React Native) + TypeScript 미니 프로젝트입니다.

공연 목록을 훑고 → 상세 화면에서 바로 재생하고 → 설정에서 언어를 바꾸는, 짧지만 끝까지 동작하는 한 줄기 흐름을
목표로 했습니다. 화면 3개, 외부 UI 라이브러리 없이 Expo 기본 구성만 사용합니다.

## 이 프로젝트가 보여 주는 것

| 포인트                      | 구현 방식                                                                                                                                                                                                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HLS 스트리밍**            | iOS는 `expo-video`(`AVPlayer`), Android는 `ExoPlayer`에 `.m3u8` 플레이리스트를 그대로 넘기고, 웹은 Safari면 `<video>`의 내장 HLS를, 크롬·엣지·파이어폭스면 `hls.js`로 MSE에 붙입니다. 네이티브 컨트롤을 끄고 진행바·재생/일시정지·음소거를 직접 그려 세 플랫폼에서 같은 UX를 유지합니다. |
| **타입세이프 다국어(i18n)** | 번역 키는 사전의 점 표기 경로 리터럴, 보간 파라미터는 **한국어 원문에서 읽어낸 `{placeholder}`** 로 결정됩니다. 없는 키, 빠진 파라미터, 남는 파라미터가 모두 **컴파일 에러**가 됩니다.                                                                                                   |
| **TypeScript 구조**         | `strict` + `noUncheckedIndexedAccess`. 화면(`app/`) · 도메인 데이터(`src/data`) · 재사용 컴포넌트(`src/components`) · 인프라(`src/i18n`, `src/theme`) 분리.                                                                                                                              |

## 화면

| 화면      | 경로          | 내용                                                          |
| --------- | ------------- | ------------------------------------------------------------- |
| 공연 피드 | `/`           | 공연 카드 목록, LIVE/다시보기 배지, 현재 언어 칩(탭하면 설정) |
| 공연 상세 | `/stage/[id]` | HLS 플레이어 + 소개·출연·스트리밍 정보, 없는 id일 때 빈 상태  |
| 설정      | `/settings`   | 기기 설정 따르기 / 한국어 / English / 日本語 전환, 앱 정보    |

## 기술 스택

설치되어 실제로 빌드에 사용된 버전입니다.

|                   | 버전    |
| ----------------- | ------- |
| Expo SDK          | 58.1.1  |
| React Native      | 0.88.1  |
| React             | 19.3.0  |
| TypeScript        | 6.0.3   |
| expo-video        | 58.0.14 |
| expo-router       | 58.0.34 |
| expo-localization | 58.0.5  |
| hls.js            | 1.7.5   |
| Prettier          | 3.x     |

> `expo-av`는 SDK 58에서 번들 모듈 목록에서 빠졌습니다. 영상 재생은 `expo-av` 대신 `expo-video`를 사용합니다.

## 디렉터리

```
.
├── app/                       # expo-router 파일 기반 라우팅
│   ├── _layout.tsx            # I18nProvider + Stack (헤더 타이틀도 번역됨)
│   ├── index.tsx              # 공연 피드
│   ├── settings.tsx           # 언어 설정
│   └── stage/[id].tsx         # 공연 상세 + 플레이어
├── src/
│   ├── components/
│   │   ├── HlsPlayer.tsx      # HLS 재생·로딩·에러·커스텀 컨트롤 (iOS/Android)
│   │   ├── HlsPlayer.web.tsx  # 같은 컨트롤을 hls.js로 구동 (웹)
│   │   ├── HlsPlayer.types.ts # 두 플레이어가 공유하는 props 타입
│   │   └── StageCard.tsx      # 목록 카드
│   ├── data/
│   │   └── stages.ts          # 샘플 카탈로그(다국어 메타데이터 포함)
│   ├── i18n/
│   │   ├── locales/ko.ts      # 원본 사전
│   │   ├── locales/en.ts      # ko.ts 형태를 satisfies로 검증
│   │   ├── locales/ja.ts
│   │   ├── types.ts           # 키 경로·보간 파라미터 타입 유도
│   │   ├── dictionaries.ts    # 로케일 목록·기기 언어 해석
│   │   ├── translate.ts       # 조회 + 보간 (+ 한국어 폴백)
│   │   ├── I18nProvider.tsx   # Context + useTranslation
│   │   ├── format.ts          # Intl 날짜, 재생 시간 표기, 콘텐츠 번역 선택
│   │   ├── index.ts
│   │   └── __tests__/types.test-d.ts   # 타입 계약(tsc가 테스트 러너)
│   └── theme/tokens.ts        # 색·간격·타이포 토큰
├── app.json
├── package.json
├── vercel.json                # SPA rewrite (하위 경로 → index.html)
└── tsconfig.json
```

## 실행

```bash
npm install

npx expo start          # Expo Go / 시뮬레이터에서 실행 (QR 코드)
npm run web             # 브라우저에서 실행
npm run typecheck       # tsc --noEmit
npm run format          # prettier
```

샘플 스트림은 공개 HLS 테스트 자산(Apple BipBop, Mux 테스트 스트림)이라 별도 CDN 키 없이 바로 재생됩니다.
`src/data/stages.ts`의 `hlsUrl`만 실제 주소로 바꾸면 됩니다.

## 배포

`expo.web.output`이 `single`이라 웹 빌드 결과는 `index.html` 한 장입니다. `/stage/spring-overture`처럼 하위 경로로
바로 들어오거나 새로고침하면 Vercel이 404를 돌려주므로, `vercel.json`에서 알 수 없는 경로를 `index.html`로 되돌립니다.
정적 파일은 그대로 서빙되고, 실제 라우팅은 expo-router가 클라이언트에서 해결합니다.

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## 설계 노트

### 1. HLS 플레이어 (`src/components/HlsPlayer.tsx`)

`HlsPlayer.tsx`는 iOS·Android용이고, 웹은 같은 폴더의 `HlsPlayer.web.tsx`가 맡습니다(Metro의 플랫폼 해석).
상태 전이와 컨트롤은 두 파일이 같고, 소스를 재생하는 방법만 다릅니다.

- **Safari**: `navigator.vendor`가 Apple이면 `<video>`에 `.m3u8`을 그대로 넘겨 내장 HLS로 재생합니다.
- **크롬·엣지·파이어폭스**: MSE가 있으므로 `hls.js`를 붙입니다. 최신 크롬은
  `canPlayType('application/vnd.apple.mpegurl')`에 `"maybe"`라고 답한 뒤 `MEDIA_ERR_SRC_NOT_SUPPORTED`로 실패하기 때문에,
  판단은 `canPlayType`보다 `Hls.isSupported()`를 먼저 봅니다.
- **둘 다 없음**: 오류 카드에 `player.unsupported`("이 브라우저는 HLS 재생을 지원하지 않아요")를 보여 줍니다.
- **진행바**: 웹에서는 `Pressable` 대신 DOM 요소입니다. react-native-web의 press 이벤트에는 `locationX`가 없어서,
  클릭의 `clientX`와 히트 영역의 `getBoundingClientRect()`로 비율을 구합니다.
- **오류·재시도**: 매니페스트 자체가 안 오면 로더 복구로는 풀 수 없으므로 바로 오류 카드로 보내고,
  **다시 시도**는 `hls.js` 인스턴스를 새로 만들어 처음부터 다시 받습니다.

플레이어 상태는 한 방향으로만 흐릅니다: **player 이벤트 → React 상태 → 컨트롤 UI**.

```tsx
const player = useVideoPlayer(source, (instance) => {
  instance.timeUpdateEventInterval = 0.25; // 진행바 갱신 주기
});

useEffect(() => {
  const subscriptions = [
    player.addListener('statusChange', ({ status, error }) => {
      /* idle → loading → readyToPlay | error */
    }),
    player.addListener('playingChange', ({ isPlaying }) => setIsPlaying(isPlaying)),
    player.addListener('timeUpdate', ({ currentTime }) => setCurrentTime(currentTime)),
    player.addListener('mutedChange', ({ muted }) => setIsMuted(muted)),
  ];
  return () => subscriptions.forEach((subscription) => subscription.remove());
}, [player]);
```

- **로딩**: `idle | loading`일 때 스피너와 안내 문구를 덮어 그립니다. 버퍼링 중에도 화면이 비지 않습니다.
- **에러**: `statusChange`의 `error.message`를 그대로 노출하고 **다시 시도** 버튼이 `player.replace(source)`로
  재요청합니다. 실패한 상태에서 재생 버튼을 눌러도 같은 재시도 경로로 들어갑니다.
- **소스 교체**: 같은 플레이어 인스턴스를 유지한 채 `replace()`로 갈아 끼워, 화면 간 이동 시
  이벤트 구독과 상태 관리가 초기화되지 않습니다.
- **컨트롤**: 진행바는 `onLayout`으로 잰 폭과 터치 좌표로 비율을 구해 `seekBy()`로 이동합니다.
  시간 표기는 `1:35`처럼 언어와 무관하게 고정했습니다.
- **접근성**: 재생/일시정지·음소거·진행바에 `accessibilityRole`/`accessibilityLabel`/`accessibilityValue`를 지정했습니다.

### 2. 타입세이프 i18n

`ko.ts`가 원본입니다. `as const`로 선언해 문장이 **리터럴 타입**으로 남고, 여기서 키 경로와 보간 파라미터를 뽑아냅니다.

```ts
const t = createTranslator('ko');

t('feed.title'); // ✅ 파라미터 없음
t('feed.subtitle', { count: 4 }); // ✅ {count}가 원문에 있음

t('feed.subtitle'); // ❌ 파라미터 누락
t('feed.subtitle', { total: 4 }); // ❌ 없는 파라미터 이름
t('feed.title', { count: 1 }); // ❌ 받지 않는 파라미터
t('feed.nope'); // ❌ 없는 키
```

- 키 경로: 사전의 잎 노드를 템플릿 리터럴 타입으로 이어 붙여 `'feed.title' | 'stage.synopsis' | …`를 만듭니다.
- 파라미터: 그 키의 **한국어 문장**에서 `{...}`를 정규식 없이 타입 수준에서 뽑아 `Record<파라미터명, string | number>`를 요구합니다.
- 위 ❌ 네 줄은 `src/i18n/__tests__/types.test-d.ts`에 `@ts-expect-error`로 고정되어 있습니다.
  누군가 타입을 무디게 만들면 `tsc`가 "쓰이지 않은 지시문"으로 실패합니다. 즉 `npm run typecheck`가 i18n 테스트입니다.
- 여러 언어를 맞추는 일은 `en.ts`/`ja.ts`의 `satisfies MessageShape`가 맡습니다. `ko.ts`에 키를 추가하면
  두 파일이 컴파일 에러로 즉시 알려 줍니다.

**왜 JSON이 아니라 `as const` TS 모듈인가** — `resolveJsonModule`으로 JSON을 import하면 모든 문자열이
`string`으로 넓어져(widening) 보간 파라미터를 추론할 수 없습니다. 리터럴을 지키려면 `as const` 선언이 필요합니다.
번역가에게 JSON을 넘겨야 하는 단계가 오면 `locales/*.ts`에서 JSON을 생성하는 코드젠을 추가하는 편이 안전합니다.
파일 내용은 순수 데이터라 그대로 내보낼 수 있습니다.

UI 문구와 콘텐츠 메타데이터는 분리했습니다. 공연 제목·소개는 `LocalizedText`(`{ ko, en, ja }`)로 데이터에 두고
`pickLocalized()`로 고릅니다. 스키마·운영 데이터가 늘어나도 UI 사전이 부풀지 않습니다.

기기 언어는 `expo-localization`의 `languageTag`를 지원 로케일로 매핑하고, 지원하지 않는 언어는 한국어로 폴백합니다.
날짜는 `Intl.DateTimeFormat`, 재생 시간은 언어와 무관한 `m:ss`를 사용합니다.

### 3. 상태 관리

전역 상태는 `I18nProvider` 하나입니다. `t`는 로케일별로 `useMemo`해 같은 언어 안에서는 참조가 유지되므로,
언어가 바뀔 때만 화면 전체가 다시 그려집니다. 헤더 타이틀도 같은 사전을 쓰기 때문에 앱을 새로 띄우지 않아도
언어 전환이 즉시 반영됩니다.

## 검증한 것

| 항목                               | 결과                                             |
| ---------------------------------- | ------------------------------------------------ |
| `npx tsc --noEmit`                 | 에러 0 (strict, `noUncheckedIndexedAccess` 포함) |
| `npx expo export --platform web`   | 성공 — 라우트 3개 + `_layout` 번들 생성          |
| i18n 부정 케이스 4종               | 모두 컴파일 에러로 잡힘 (`types.test-d.ts`)      |
| 샘플 HLS 4개                       | 응답 200, 마스터 플레이리스트 확인               |
| `/stage/spring-overture` 직접 접속 | 404 없이 상세 화면 렌더 (Vercel SPA rewrite)     |
| 데스크톱 크롬 재생                 | 4편 모두 `hls.js`로 재생 — 시간 진행·프레임 렌더 |
| 진행바 seek                        | 75% 지점 클릭 → 2:04로 이동                      |

## 다음 단계

1. **언어 선택 영속화** — 지금은 앱을 다시 켜면 기기 설정으로 돌아갑니다. `expo-sqlite/kv-store` 또는 AsyncStorage로 마지막 선택을 저장.
2. **자막** — HLS의 WebVTT 트랙을 `expo-video`의 자막 API로 연결하고 언어 설정과 묶기.
3. **화질 선택** — 마스터 플레이리스트의 `EXT-X-STREAM-INF`를 읽어 수동 화질 선택 UI 추가.
4. **PiP·백그라운드 오디오** — `expo-video` config plugin 옵션과 오디오 세션 설정.
5. **이어보기·재시도 정책** — 재생 위치 저장, 네트워크 단절 시 지수 백오프 재시도.
6. **테스트** — `jest-expo` + React Native Testing Library로 `HlsPlayer` 상태 전이(로딩→재생→에러→재시도) 검증.
7. **CI** — GitHub Actions에서 `typecheck` + `prettier --check` + 테스트, `eas build`로 실기기 빌드.
8. **실제 CDN/DRM** — FairPlay / Widevine 연동과 토큰 기반 URL 서명.

## 참고

- 샘플 스트림: Apple `bipbop` 예제, Mux 공개 테스트 스트림
- `expo-video` 문서: https://docs.expo.dev/versions/latest/sdk/video/
- `expo-localization` 문서: https://docs.expo.dev/versions/latest/sdk/localization/
