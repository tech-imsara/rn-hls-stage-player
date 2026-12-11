/**
 * Props shared by the native (`HlsPlayer.tsx`) and web (`HlsPlayer.web.tsx`)
 * players. Metro picks the `.web` file on web, so both must accept exactly this.
 */
export type HlsPlayerProps = {
  /** A `.m3u8` playlist URL. */
  readonly source: string;
  readonly autoPlay?: boolean;
};
