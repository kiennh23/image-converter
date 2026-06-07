import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  MAX_FILE_SIZE,
} from "./constants";

/** Magic-number signatures for the formats we accept. */
const SIGNATURES: { test: (b: Uint8Array) => boolean }[] = [
  { test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }, // JPEG
  {
    test: (b) =>
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a, // PNG
  },
  {
    test: (b) =>
      b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38, // GIF8
  },
  {
    // RIFF....WEBP
    test: (b) =>
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50,
  },
  {
    // ISO-BMFF "ftyp" box at offset 4 -> AVIF / HEIC / HEIF
    test: (b) =>
      b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70,
  },
];

export interface FileValidationResult {
  ok: boolean;
  reason?: string;
}

/** Validate declared MIME type, extension and size of an uploaded file. */
export function validateFileShell(file: File): FileValidationResult {
  if (file.size <= 0) return { ok: false, reason: "Empty file" };
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, reason: "File exceeds 50MB limit" };
  }

  const mimeOk = (ACCEPTED_MIME_TYPES as readonly string[]).includes(file.type);
  const lower = file.name.toLowerCase();
  const extOk = (ACCEPTED_EXTENSIONS as readonly string[]).some((ext) =>
    lower.endsWith(ext)
  );

  // Accept if either the declared MIME or the extension is recognised. Some
  // browsers report an empty MIME type for HEIC/AVIF, so the extension is a
  // valid fallback. The byte-signature check below is the real gate.
  if (!mimeOk && !extOk) {
    return { ok: false, reason: "Unsupported file type" };
  }
  return { ok: true };
}

/** Verify the file's magic-number signature matches an accepted image format. */
export function validateMagicBytes(buffer: Buffer): FileValidationResult {
  if (buffer.length < 12) {
    return { ok: false, reason: "File too small to be a valid image" };
  }
  const head = new Uint8Array(buffer.subarray(0, 16));
  const matches = SIGNATURES.some((sig) => sig.test(head));
  if (!matches) {
    return { ok: false, reason: "File content is not a recognised image" };
  }
  return { ok: true };
}
