import { Readable } from "node:stream";
import { ZipArchive } from "archiver";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { MAX_FILES_PER_REQUEST } from "@/lib/constants";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { resolveOutput } from "@/lib/storage";
import { sanitizeFilename } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ZipRequestItem {
  id: string;
  name: string;
}

export async function POST(request: NextRequest): Promise<Response> {
  const ip = getClientIp(request);
  const limit = rateLimit(`zip:${ip}`, 20);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  let body: { files?: ZipRequestItem[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const items = Array.isArray(body.files) ? body.files : [];
  if (items.length === 0) {
    return NextResponse.json({ error: "No files requested." }, { status: 400 });
  }
  if (items.length > MAX_FILES_PER_REQUEST) {
    return NextResponse.json(
      { error: `Too many files (max ${MAX_FILES_PER_REQUEST}).` },
      { status: 400 }
    );
  }

  // Resolve every requested id to a real, stored output path up front.
  const resolved = await Promise.all(
    items.map(async (item) => {
      const found = await resolveOutput(item.id);
      return found ? { ...found, name: sanitizeFilename(item.name) } : null;
    })
  );
  const valid = resolved.filter((r): r is NonNullable<typeof r> => r !== null);
  if (valid.length === 0) {
    return NextResponse.json(
      { error: "None of the requested files are available." },
      { status: 404 }
    );
  }

  const archive = new ZipArchive({ zlib: { level: 6 } });

  // De-duplicate names inside the archive (e.g. two photo.webp files).
  const used = new Map<string, number>();
  for (const file of valid) {
    let entryName = file.name;
    const seen = used.get(entryName) ?? 0;
    if (seen > 0) {
      const dot = entryName.lastIndexOf(".");
      entryName =
        dot > 0
          ? `${entryName.slice(0, dot)}-${seen}${entryName.slice(dot)}`
          : `${entryName}-${seen}`;
    }
    used.set(file.name, seen + 1);
    archive.file(file.path, { name: entryName });
  }

  // Finalize asynchronously; errors surface on the stream.
  archive.on("error", (err) => {
    console.error("Archive error:", err);
  });
  void archive.finalize();

  const webStream = Readable.toWeb(archive) as unknown as ReadableStream;
  return new Response(webStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="converted-images.zip"',
      "Cache-Control": "no-store",
    },
  });
}
