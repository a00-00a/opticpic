export interface OpticPicConfig {
  src?: string;
  dest?: string;
  outTs?: string;
  format?: "webp" | "avif";
  lossless?: boolean;
}

export interface ImageMetadata {
  keyName: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
}
