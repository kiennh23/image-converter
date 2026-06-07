import type {
  CompressionMode,
  ConvertSettings,
  OutputFormat,
  ResizeMode,
} from "@/types";
import { DEFAULT_QUALITY, OUTPUT_FORMATS } from "./constants";

const VALID_FORMATS = OUTPUT_FORMATS.map((f) => f.value);
const VALID_MODES: CompressionMode[] = ["lossy", "lossless"];
const VALID_RESIZE: ResizeMode[] = ["none", "width", "height"];

/** Parse and normalise conversion settings from multipart form fields. */
export function parseSettings(form: FormData): ConvertSettings {
  const format = pick<OutputFormat>(form.get("format"), VALID_FORMATS, "webp");
  const mode = pick<CompressionMode>(form.get("mode"), VALID_MODES, "lossy");
  const resizeMode = pick<ResizeMode>(form.get("resizeMode"), VALID_RESIZE, "none");

  const qualityRaw = Number(form.get("quality"));
  const quality = Number.isFinite(qualityRaw)
    ? Math.min(100, Math.max(1, Math.round(qualityRaw)))
    : DEFAULT_QUALITY;

  const resizeRaw = Number(form.get("resizeValue"));
  const resizeValue =
    resizeMode !== "none" && Number.isFinite(resizeRaw) && resizeRaw > 0
      ? Math.min(20000, Math.round(resizeRaw))
      : null;

  return { format, quality, mode, resizeMode, resizeValue };
}

function pick<T extends string>(
  value: FormDataEntryValue | null,
  allowed: readonly T[],
  fallback: T
): T {
  const v = typeof value === "string" ? (value as T) : fallback;
  return allowed.includes(v) ? v : fallback;
}
