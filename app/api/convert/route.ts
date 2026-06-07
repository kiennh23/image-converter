import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { ApiError, ConvertResult } from "@/types";
import { MAX_FILE_SIZE, OUTPUT_EXT } from "@/lib/constants";
import { processImage } from "@/lib/image-processor";
import { parseSettings } from "@/lib/parse-settings";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { cleanupExpired, newId, saveOutput } from "@/lib/storage";
import { sanitizeFilename, savedPercent, stripExtension } from "@/lib/utils";
import { validateFileShell, validateMagicBytes } from "@/lib/validation";

// Sharp requires the Node.js runtime (native bindings).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(message: string, status: number): NextResponse<ApiError> {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  // Best-effort cleanup of expired temp files (throttled internally).
  void cleanupExpired();

  const ip = getClientIp(request);
  const limit = rateLimit(`convert:${ip}`);
  if (!limit.allowed) {
    return fail("Too many requests. Please slow down.", 429);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Invalid multipart form data.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return fail("No file provided.", 400);
  }
  if (file.size > MAX_FILE_SIZE) {
    return fail("File exceeds the 50MB limit.", 413);
  }

  const shell = validateFileShell(file);
  if (!shell.ok) return fail(shell.reason ?? "Invalid file.", 415);

  const buffer = Buffer.from(await file.arrayBuffer());
  const magic = validateMagicBytes(buffer);
  if (!magic.ok) return fail(magic.reason ?? "Invalid image.", 415);

  const settings = parseSettings(form);

  try {
    const processed = await processImage(buffer, settings);
    const id = newId();
    const ext = OUTPUT_EXT[settings.format];
    await saveOutput(id, ext, processed.data);

    const baseName = sanitizeFilename(stripExtension(file.name)) || "image";
    const outputName = `${baseName}.${ext}`;

    const result: ConvertResult = {
      id,
      originalName: file.name,
      outputName,
      format: settings.format,
      originalSize: file.size,
      convertedSize: processed.data.length,
      savedPercent: savedPercent(file.size, processed.data.length),
      width: processed.width,
      height: processed.height,
      downloadUrl: `/api/download/${id}?name=${encodeURIComponent(outputName)}`,
    };

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Conversion failed:", err);
    return fail(
      "Could not process this image. The format may be unsupported on this server.",
      422
    );
  }
}
