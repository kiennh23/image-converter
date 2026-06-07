import type { OutputFormat } from "@/types";

/** Hard limits enforced on the server (and mirrored in the UI). */
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB per file
export const MAX_FILES_PER_REQUEST = 500;
export const DEFAULT_QUALITY = 85;

/** How long generated output files live on disk before cleanup. */
export const FILE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/** Accepted input MIME types. */
export const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/heic",
  "image/heif",
] as const;

/** Accepted input file extensions (lower-case, used as a secondary check). */
export const ACCEPTED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".heic",
  ".heif",
] as const;

/** react-dropzone accept map. */
export const DROPZONE_ACCEPT: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/avif": [".avif"],
  "image/gif": [".gif"],
  "image/heic": [".heic"],
  "image/heif": [".heif"],
};

/** Output format options shown in the UI. */
export const OUTPUT_FORMATS: { value: OutputFormat; label: string; ext: string }[] = [
  { value: "webp", label: "WebP", ext: "webp" },
  { value: "avif", label: "AVIF", ext: "avif" },
  { value: "jpeg", label: "JPEG", ext: "jpg" },
  { value: "png", label: "PNG", ext: "png" },
];

/** MIME type for each output format (used on download responses). */
export const OUTPUT_MIME: Record<OutputFormat, string> = {
  webp: "image/webp",
  avif: "image/avif",
  jpeg: "image/jpeg",
  png: "image/png",
};

/** File extension for each output format. */
export const OUTPUT_EXT: Record<OutputFormat, string> = {
  webp: "webp",
  avif: "avif",
  jpeg: "jpg",
  png: "png",
};

/** Popular resize presets (longest dimension, px). */
export const RESIZE_PRESETS = [3840, 2560, 1920, 1600, 1200, 800] as const;

/** Formats that support lossless compression. */
export const LOSSLESS_CAPABLE: OutputFormat[] = ["webp", "png"];
