import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { OUTPUT_MIME } from "@/lib/constants";
import { resolveOutput } from "@/lib/storage";
import { sanitizeFilename } from "@/lib/utils";
import type { OutputFormat } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/download/[id]">
): Promise<Response> {
  const { id } = await ctx.params;
  const resolved = await resolveOutput(id);
  if (!resolved) {
    return new Response("Not found", { status: 404 });
  }

  const info = await stat(resolved.path);
  const requestedName = request.nextUrl.searchParams.get("name");
  const filename = requestedName
    ? sanitizeFilename(requestedName)
    : `${id}.${resolved.ext}`;
  const mime = OUTPUT_MIME[resolved.ext as OutputFormat] ?? "application/octet-stream";

  const nodeStream = createReadStream(resolved.path);
  const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream;

  return new Response(webStream, {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(info.size),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
