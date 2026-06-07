import sharp from "sharp";
import type { ConvertSettings, ImageMetadata, OutputFormat } from "@/types";

// Avoid sharp caching large buffers across requests; keep memory predictable
// when processing big batches one image at a time.
sharp.cache(false);
sharp.concurrency(1);

export interface ProcessedImage {
  data: Buffer;
  width: number;
  height: number;
  format: OutputFormat;
}

/** Read intrinsic metadata (dimensions/format) from an image buffer. */
export async function readMetadata(buffer: Buffer): Promise<ImageMetadata> {
  const meta = await sharp(buffer, { failOn: "none" }).metadata();
  return {
    width: meta.width ?? 0,
    height: meta.height ?? 0,
    format: meta.format ?? "unknown",
    size: buffer.length,
  };
}

/**
 * Convert/resize/compress an image buffer according to the given settings.
 * EXIF and other metadata are stripped by default (sharp drops metadata unless
 * explicitly told to keep it). Processing is streamed through sharp's pipeline
 * so the full decoded bitmap is the only large allocation.
 */
export async function processImage(
  buffer: Buffer,
  settings: ConvertSettings
): Promise<ProcessedImage> {
  const { format, quality, mode, resizeMode, resizeValue } = settings;
  const q = clampQuality(quality);
  const lossless = mode === "lossless";

  // `failOn: "none"` keeps slightly malformed but decodable images working
  // (e.g. truncated JPEGs) instead of throwing.
  let pipeline = sharp(buffer, { failOn: "none", animated: true }).rotate();

  if (resizeMode !== "none" && resizeValue && resizeValue > 0) {
    pipeline = pipeline.resize({
      width: resizeMode === "width" ? resizeValue : undefined,
      height: resizeMode === "height" ? resizeValue : undefined,
      withoutEnlargement: true,
      fit: "inside",
    });
  }

  switch (format) {
    case "webp":
      pipeline = pipeline.webp({ quality: q, effort: 6, lossless });
      break;
    case "avif":
      // AVIF has no true lossless mode in sharp; lossless requests use top quality.
      pipeline = pipeline.avif({ quality: lossless ? 100 : q, effort: 4 });
      break;
    case "jpeg":
      pipeline = pipeline.jpeg({ quality: q, mozjpeg: true });
      break;
    case "png":
      // PNG is inherently lossless; quality drives palette quantisation when lossy.
      pipeline = pipeline.png({
        compressionLevel: 9,
        quality: lossless ? 100 : q,
        palette: !lossless,
      });
      break;
  }

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return {
    data,
    width: info.width,
    height: info.height,
    format,
  };
}

function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return 85;
  return Math.min(100, Math.max(1, Math.round(q)));
}
