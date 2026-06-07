/** Output image formats supported by the converter. */
export type OutputFormat = "webp" | "avif" | "jpeg" | "png";

/** Lossy gives smaller files; lossless preserves exact pixels. */
export type CompressionMode = "lossy" | "lossless";

/** How resizing should be applied to the source image. */
export type ResizeMode = "none" | "width" | "height";

/** Conversion settings shared by the UI and the API. */
export interface ConvertSettings {
  format: OutputFormat;
  quality: number; // 1-100
  mode: CompressionMode;
  resizeMode: ResizeMode;
  resizeValue: number | null; // pixels, used when resizeMode !== "none"
}

/** Metadata read from an uploaded image before conversion. */
export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  size: number; // bytes
}

/** Successful conversion result returned by POST /api/convert. */
export interface ConvertResult {
  id: string;
  originalName: string;
  outputName: string;
  format: OutputFormat;
  originalSize: number; // bytes
  convertedSize: number; // bytes
  savedPercent: number; // 0-100
  width: number;
  height: number;
  downloadUrl: string;
}

/** Error envelope returned by API routes. */
export interface ApiError {
  error: string;
}

/** Lifecycle status of a file in the client-side queue. */
export type FileStatus = "pending" | "processing" | "done" | "error";

/** A file tracked in the client converter queue. */
export interface QueuedFile {
  id: string; // client-generated id
  file: File;
  previewUrl: string;
  status: FileStatus;
  progress: number; // 0-100
  metadata?: ImageMetadata;
  result?: ConvertResult;
  error?: string;
}
